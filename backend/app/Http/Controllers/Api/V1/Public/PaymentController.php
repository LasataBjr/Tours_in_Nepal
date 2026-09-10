<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Payment;
use App\Services\Payments\CurrencyConversionService;
use App\Services\Payments\EsewaPaymentService;
use App\Services\Payments\KhaltiPaymentService;
use App\Services\Payments\ManualPaymentService;
use App\Services\Payments\ManualPaymentProofService;
use App\Services\Payments\PaymentAttemptService;
use App\Http\Requests\SubmitManualPaymentProofRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use InvalidArgumentException;
use Throwable;

class PaymentController extends Controller
{
    public function __construct(
        protected CurrencyConversionService $currencyConverter,
        protected EsewaPaymentService $esewaPaymentService,
        protected KhaltiPaymentService $khaltiPaymentService,
        protected ManualPaymentService $manualPaymentService,
        protected ManualPaymentProofService $manualPaymentProofService,
        protected PaymentAttemptService $paymentAttemptService
    ) {
    }

    /** Initialize a new payment attempt for a booking.
     * Accessible via:
     * POST /api/v1/payments/initiate
     *
     * Flow:
     * React Checkout
     *      ↓
     * PaymentController@initiate
     *      ↓
     * Create pending payment
     *      ↓
     * Currency conversion if required
     *      ↓
     * Gateway-specific service
     *      ↓
     * Return checkout/redirect data
     */
    
    public function initiate(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'booking_reference' => 'required|string|exists:bookings,booking_reference',
            'gateway' => 'required|string|in:stripe,esewa,khalti',
            'success_url' => 'required|url',
            'cancel_url' => 'required|url',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Payment initialization inputs are invalid.',
                'errors' => $validator->errors(),
            ], 422);
        }

        /* Only bookings that still require payment may create a new payment attempt.*/
        $booking = Booking::where('booking_reference', $request->input('booking_reference'))
            ->whereIn('status', ['pending', 'awaiting_payment'])
            ->first();

        if (!$booking) {
            return response()->json([
                'success' => false,
                'message' => 'Active booking record not found or payment has already been processed.',
            ], 404);
        }
        // Centralized check for completed or active payment attempts
        $this->paymentAttemptService ->ensureCanCreateAttempt($booking);

        /* A completed payment is terminal. Prevent duplicate attempts. */
        $completedPaymentExists = Payment::where('booking_id', $booking->id)
            ->where('status', 'completed')
            ->exists();

        if ($completedPaymentExists) {
            return response()->json([
                'success' => false,
                'message' => 'This booking already has a completed payment.',
            ], 409);
        }

        /* Check for an existing unexpired active (pending) payment attempt */
        $activePayment = $booking->payments()
            ->where('status', 'pending')
            ->where(function ($query) {
                $query->whereNull('expires_at')
                    ->orWhere('expires_at', '>', now());
            })
            ->latest('id')
            ->first();

        if ($activePayment) {
            return response()->json([
                'success' => false,
                'message' => 'An active payment attempt already exists for this booking.',
                'payment' => $activePayment,
            ], 409);
        }

        try {
            return DB::transaction(function () use ($request, $booking) {

                /* Internal payment reference. */
                $paymentReference = 'PAY-' . strtoupper(Str::random(4)) . '-' . $booking->booking_reference;
                $gateway = $request->input('gateway');

                // 1. Establish Commercial & Gateway Currencies
                $amount = (float) $booking->total_amount;
                $currency = strtoupper($booking->currency);

                $gatewayCurrency = match ($gateway) {
                    'esewa', 'khalti' => 'NPR',
                    default => $currency,
                };

                // Default state assuming 1:1 same currency
                $gatewayAmount = $amount;
                $exchangeRate = 1.000000;
                $baseExchangeRate = 1.000000;
                $fxBufferPercent = 0.00;

                // 2. Perform FX Conversion via CurrencyConversionService when currencies differ
                if ($currency !== $gatewayCurrency) {
                    $conversion = $this->currencyConverter->convertForGateway(
                        $amount,
                        $currency,
                        $gatewayCurrency
                    );

                    $gatewayAmount = $conversion['converted'];
                    $exchangeRate = $conversion['rate'];
                    $baseExchangeRate = $conversion['base_rate'];
                    $fxBufferPercent = $conversion['buffer_percent'];
                }

                // 3. Create Payment Ledger with Full FX Audit Trail
                $payment = Payment::create([
                    'booking_id' => $booking->id,
                    'gateway' => $gateway,
                    'payment_method' => $gateway,
                    'payment_reference' => $paymentReference,
                    'gateway_transaction_id' => null,

                    // Original commercial amount
                    'amount' => $amount,
                    'currency' => $currency,

                    // Amount actually sent to gateway
                    'gateway_amount' => $gatewayAmount,
                    'gateway_currency' => $gatewayCurrency,

                    // FX audit information
                    'base_exchange_rate' => $baseExchangeRate,
                    'fx_buffer_percent' => $fxBufferPercent,
                    'exchange_rate' => $exchangeRate,

                    'status' => 'pending',
                    'raw_response' => null,
                    'paid_at' => null,

                    'expires_at' => now()->addMinutes(
                        (int) config('services.payments.attempt_expiry_minutes', 15)
                    ),
                ]);

                /** Transition booking status to awaiting_payment */
                if ($booking->status !== 'awaiting_payment') {
                    $booking->update(['status' => 'awaiting_payment']);
                }

                /* Gateway-specific initialization */
                switch ($payment->gateway) {
                    case 'esewa':
                        $checkoutData = $this->esewaPaymentService->initiate(
                            $payment,
                            $request->input('success_url'),
                            $request->input('cancel_url')
                        );

                        return response()->json([
                            'success' => true,
                            'message' => 'eSewa payment checkout initialized successfully.',
                            'data' => array_merge(
                                [
                                    'payment_reference' => $payment->payment_reference,
                                    'gateway' => $payment->gateway,
                                    'original_amount' => (float) $payment->amount,
                                    'original_currency' => $payment->currency,
                                    'converted_gateway_amount' => (float) $payment->gateway_amount,
                                    'gateway_currency' => $payment->gateway_currency,
                                    'base_exchange_rate' => (float) $payment->base_exchange_rate,
                                    'fx_buffer_percent' => (float) $payment->fx_buffer_percent,
                                    'exchange_rate' => (float) $payment->exchange_rate,
                                ],
                                $checkoutData
                            ),
                        ], 201);

                    case 'khalti':
                        $checkoutData = $this->khaltiPaymentService->initiate(
                            $payment,
                            route('payments.khalti.callback')
                        );

                        return response()->json([
                            'success' => true,
                            'message' => 'Khalti payment checkout initialized successfully.',
                            'data' => array_merge(
                                [
                                    'payment_reference' => $payment->payment_reference,
                                    'gateway' => $payment->gateway,
                                    'original_amount' => (float) $payment->amount,
                                    'original_currency' => $payment->currency,
                                    'converted_gateway_amount' => (float) $payment->gateway_amount,
                                    'gateway_currency' => $payment->gateway_currency,
                                    'exchange_rate' => (float) $payment->exchange_rate,
                                ],
                                $checkoutData
                            ),
                        ], 201);

                    case 'stripe':
                        return response()->json([
                            'success' => false,
                            'message' => 'Stripe payment gateway integration is not configured yet.',
                        ], 501);

                    default:
                        return response()->json([
                            'success' => false,
                            'message' => 'Unsupported payment gateway.',
                        ], 422);
                }
            });
        } catch (InvalidArgumentException $e) {
            Log::error(
                'Payment currency conversion failed.',
                [
                    'booking_reference' => $request->input('booking_reference'),
                    'currency' => $booking->currency ?? null,
                    'gateway' => $request->input('gateway'),
                    'error' => $e->getMessage(),
                ]
            );

            return response()->json([
                'success' => false,
                'message' => 'Payment currency conversion is not available for this currency.',
            ], 422);
        }
    }


    /*Verify a payment returned by a payment gateway.
     *Accessible via:
     * POST /api/v1/payments/verify
     * IMPORTANT:
     * This endpoint must NEVER decide that a payment is successful
     * merely because the customer supplied "success" in the request.
     * The gateway service must verify the transaction.*/
    public function verify(Request $request): JsonResponse
    {
        /*------------------ eSewa callback lane ------------------  *
         * eSewa returns its callback data inside the "data" field.*/
        if ($request->has('data')) {

            $encodedData = $request->input('data');
            $decodedData = json_decode(base64_decode($encodedData), true);

            if (!is_array($decodedData)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid gateway callback payload.',
                ], 422);
            }

            $paymentReference = $decodedData['transaction_uuid'] ?? null;
            $transactionId = $decodedData['transaction_code'] ?? null;

            if (!$paymentReference || !$transactionId) {
                return response()->json([
                    'success' => false,
                    'message' => 'Required gateway transaction identifiers are missing.',
                ], 422);
            }

            $payment = Payment::where('payment_reference', $paymentReference)
                ->where('status', 'pending')
                ->with('booking')
                ->first();

            if (!$payment) {
                return response()->json([
                    'success' => false,
                    'message' =>
                        'Matching pending payment record not found or already processed.',
                ], 404);
            }

            /* Do NOT trust decoded callback data by itself.
             * The service will communicate with eSewa / validate
             * the required signature and transaction information. */
            return $this->processGatewayVerification($payment, $request, $transactionId, $decodedData);
        }

        /*--------------------- Development / testing lane ----------------------
         *This allows Postman testing before the actual gateway
         * integration is completely implemented. */
        $validator = Validator::make($request->all(), [
            'payment_reference' => 'required|string|exists:payments,payment_reference',            
            'gateway_transaction_id' => 'required|string|max:100',
            'raw_payload' => 'required|array'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Payment verification payload is invalid.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $payment = Payment::where('payment_reference', $request->input('payment_reference'))
            ->where('status', 'pending')
            ->with('booking')
            ->first();

        if (!$payment) {
            return response()->json([
                'success' => false,
                'message' =>
                    'Matching pending payment record not found or already processed.',
            ], 404);
        }

        $transactionId = $request->input('gateway_transaction_id');
        $payload = $request->input('raw_payload');

        return $this->processGatewayVerification($payment, $request, $transactionId, $payload);
    }

    /* Process the result returned by a gateway-specific verification service.
     * This keeps the main verify() method clean and makes it easier to add more gateways later. */
    private function processGatewayVerification(Payment $payment, Request $request, string $transactionId, array $payload): JsonResponse {
        /** Remove sensitive values before storing gateway response.
         * Never store CVV, passwords, secret tokens, etc.*/
        $sanitizedPayload = collect($payload)
            ->except(['card_cvv', 'cvv', 'password', 'secret_token', 'api_secret'])
            ->toArray();
        $paymentReference = $payment->payment_reference;

        return DB::transaction(function () use ($payment, $paymentReference, $request, $transactionId, $sanitizedPayload) {
            // Pessimistic lock inside transaction to prevent double verification
            $payment = Payment::where('payment_reference', $paymentReference)
                ->where('status', 'pending')
                ->lockForUpdate()
                ->first();

            if (!$payment) {
                return response()->json([
                    'success' => false,
                    'message' => 'Matching pending payment record not found or already processed.',
                ], 404);
            }
        
            /* Gateway-specific verification. */
            $isVerifiedSecurely = $this->verifyWithGatewaySecurely($payment, $request, $transactionId, $sanitizedPayload);
            /*--------------------- SUCCESSFUL PAYMENT ----------------------- */
            if ($isVerifiedSecurely) {
                $payment->update([
                    'gateway_transaction_id' => $transactionId,
                    'status' => 'completed',
                    'raw_response' => $sanitizedPayload,
                    'paid_at' => now(),
                ]);

                /* Payment is now officially completed.
                 * Only at this point should the booking become
                 * confirmed.*/
                if ($payment->booking && $payment->booking->status !== 'confirmed') {
                    $payment->booking->update(['status' => 'confirmed']);
                    Log::info("Payment confirmed via [{$payment->gateway}] for Booking [{$payment->booking->booking_reference}].");
                }

                return response()->json([
                    'success' => true,
                    'message' =>
                        'Payment successfully verified and booking confirmed.',
                    'data' => [
                        'payment_reference' => $payment->payment_reference,
                        'gateway_transaction_id' => $transactionId,
                        'status' => 'completed',
                        'booking_reference' => $payment->booking?->booking_reference,
                        'booking_status' => $payment->booking?->status,
                    ],
                ], 200);
            }

            /*-------------------- FAILED PAYMENT ----------------------*/
            $payment->update([
                'gateway_transaction_id' => $transactionId,
                'status' => 'failed',
                'raw_response' => $sanitizedPayload,
                'paid_at' => null,
            ]);

            /*A failed payment does NOT confirm the booking.*/
            if ($payment->booking && $payment->booking->status === 'awaiting_payment') {
                /*We intentionally leave the booking as
                 * awaiting_payment. The customer may attempt another payment.*/
            }
            Log::warning("Payment verification failed for [{$payment->payment_reference}] via [{$payment->gateway}].");

            return response()->json([
                'success' => false,
                'message' =>
                    'Payment gateway verification failed. Payment was not completed.',
                'data' => [
                    'payment_reference' => $payment->payment_reference,
                    'status'            => 'failed',
                    'booking_reference' => $payment->booking?->booking_reference,
                    'booking_status'    => $payment->booking?->status,
                ],
            ], 400);
        });
    }

    /*Gateway verification dispatcher.
     * This controller decides WHICH service should perform
     * verification. The service decides HOW verification works.  */
    private function verifyWithGatewaySecurely(Payment $payment, Request $request, string $transactionId, array $payload): bool {

        switch ($payment->gateway) {

            case 'esewa':
                return $this->esewaPaymentService->verify($request, $payment);
                                
            case 'khalti':
                /* KhaltiPaymentService will be added later. */
                return false;

            case 'stripe':
                /* StripePaymentService will be added later. */
                return false;

            default:
                return false;
        }
    }

    /**
     * Handle Khalti return callback and perform server-to-server verification.
     */
    public function khaltiCallback(Request $request)
    {
        $frontendUrl = config('app.frontend_url', 'http://localhost:5173');
        $pidx = $request->query('pidx');

        // Extract status from query parameters sent in Khalti's redirect URL
        $urlStatus = strtoupper((string) $request->query('status', ''));

        //Validate callback request
        if (!$pidx) {
            Log::warning('Khalti callback received without pidx.');

            return redirect("{$frontendUrl}/payment/failed?reason=missing_pidx");
        }

        //Find payment using pidx        
        $payment = Payment::where('gateway_transaction_id', $pidx)->first();

        if (!$payment) {
            Log::warning('Khalti callback payment not found.', ['pidx' => $pidx]);

            return redirect("{$frontendUrl}/payment/failed?reason=payment_not_found");
        }

        //Idempotency protection
        if ($payment->status === 'completed') {
            return redirect(
                "{$frontendUrl}/payment/success?payment_reference=" . urlencode($payment->payment_reference)
            );
        }

        //Handle Explicit Failure / Cancellation directly from Return URL
        /* Khalti explicitly tells us in the return URL that the user canceled
        | or the transaction expired/failed, mark the payment as failed immediately
        | without waiting for or depending on server lookup delays.
        */
        $failedStatuses = ['EXPIRED', 'CANCELED', 'USER CANCELED', 'FAILED'];

        if (in_array($urlStatus, $failedStatuses)) {
            DB::transaction(function () use ($payment, $urlStatus) {
                $lockedPayment = Payment::where('id', $payment->id)
                    ->lockForUpdate()
                    ->first();

                if (!$lockedPayment || $lockedPayment->status === 'completed') {
                    return;
                }

                $lockedPayment->update([
                    'status' => 'failed',
                    'raw_response' => array_merge(
                        $lockedPayment->raw_response ?? [],
                        ['cancellation_reason' => $urlStatus, 'canceled_at' => now()->toIso8601String()]
                    ),
                ]);
            });

            return redirect(
                "{$frontendUrl}/payment/failed?payment_reference="
                . urlencode($payment->payment_reference)
                . '&status='
                . urlencode($urlStatus)
            );
        }

        /*
        |--------------------------------------------------------------------------
        | 5. Verify payment directly with Khalti (Server-to-Server Lookup)
        |--------------------------------------------------------------------------
        |
        | Success MUST strictly be verified via API lookup. Never trust URL params
        | for completing a payment.
        |
        */
        try {
            $verification = $this->khaltiPaymentService->verify($payment, $pidx);
            $lookupStatus = strtoupper((string) ($verification['status'] ?? ''));

            // Successful payment
            if ($verification['is_successful']) {
                DB::transaction(function () use ($payment, $verification, $pidx) {
                    $lockedPayment = Payment::where('id', $payment->id)
                        ->lockForUpdate()
                        ->first();

                    if (!$lockedPayment) {
                        throw new \RuntimeException('Payment record could not be locked.');
                    }

                    if ($lockedPayment->status === 'completed') {
                        return;
                    }

                    $lockedPayment->update([
                        'status' => 'completed',
                        'gateway_transaction_id' => $pidx,
                        'paid_at' => $lockedPayment->paid_at ?? now(),
                        'raw_response' => $verification['raw_response'],
                    ]);

                    if ($lockedPayment->booking) {
                        $lockedPayment->booking->update(['status' => 'confirmed']);
                    }
                });

                return redirect(
                    "{$frontendUrl}/payment/success?payment_reference=" . urlencode($payment->payment_reference)
                );
            }

            // Secondary check: Server lookup reported explicit failure
            if (in_array($lookupStatus, $failedStatuses)) {
                DB::transaction(function () use ($payment, $verification) {
                    $lockedPayment = Payment::where('id', $payment->id)
                        ->lockForUpdate()
                        ->first();

                    if (!$lockedPayment || $lockedPayment->status === 'completed') {
                        return;
                    }

                    $lockedPayment->update([
                        'status' => 'failed',
                        'raw_response' => $verification['raw_response'] ?? null,
                    ]);
                });

                return redirect(
                    "{$frontendUrl}/payment/failed?payment_reference="
                    . urlencode($payment->payment_reference)
                    . '&status='
                    . urlencode($lookupStatus)
                );
            }

            // Fallback for Pending / Initiated / Unknown states
            return redirect(
                "{$frontendUrl}/payment/pending?payment_reference="
                . urlencode($payment->payment_reference)
                . '&status='
                . urlencode($lookupStatus)
            );

        } catch (\Throwable $exception) {
            Log::error('Khalti callback verification failed.', [
                'payment_id'        => $payment->id,
                'payment_reference' => $payment->payment_reference,
                'pidx'              => $pidx,
                'error'             => $exception->getMessage(),
            ]);

            return redirect(
                "{$frontendUrl}/payment/failed?payment_reference=" . urlencode($payment->payment_reference)
            );
        }
    }

    /**
     * Create a manual payment attempt (Bank Transfer or Western Union).
     * Accessible via: POST /api/v1/payments/manual
     */
    public function createManualPayment(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'booking_reference' => [
                'required',
                'string',
                'exists:bookings,booking_reference',
            ],
            'payment_method' => [
                'required',
                'string',
                'in:bank_transfer,western_union',
            ],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Manual payment inputs are invalid.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $booking = Booking::where(
            'booking_reference',
            $request->input('booking_reference')
        )->first();

        if (!$booking) {
            return response()->json([
                'success' => false,
                'message' => 'Booking not found.',
            ], 404);
        }

        try {
            $paymentMethod = $request->input('payment_method');
            $payment = $this->manualPaymentService->createPayment(
                $booking,
                $paymentMethod
            );

            return response()->json([
                'success' => true,
                'message' => 'Manual payment request created successfully.',
                'data' => [
                    'payment_reference' => $payment->payment_reference,
                    'booking_reference' => $booking->booking_reference,
                    'payment_method' => $payment->payment_method,
                    'gateway' => $payment->gateway,
                    'amount' => (float) $payment->amount,
                    'currency' => $payment->currency,
                    'gateway_amount' => (float) $payment->gateway_amount,
                    'gateway_currency' => $payment->gateway_currency,
                    'exchange_rate' => (float) $payment->exchange_rate,
                    'status' => $payment->status,
                    'booking_status' => $booking->fresh()->status,
                    
                    // Instructions for frontend display
                    'instructions' => $this->getPaymentInstructions(
                        $paymentMethod,
                        $payment->payment_reference,
                        (float) $payment->amount,
                        $payment->currency
                    ),
                ],
            ], 201);

        } catch (InvalidArgumentException $e) {
            $status = str_contains($e->getMessage(), 'already') ? 409 : 400;

            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], $status);

        } catch (\Throwable $e) {
            Log::error('Manual payment creation failed.', [
                'booking_reference' => $request->input('booking_reference'),
                'payment_method' => $request->input('payment_method'),
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Unable to create manual payment request.',
            ], 500);
        }
    }

    /**
     * Provide bank account / Western Union payout details for the client.
     */
    private function getPaymentInstructions(string $method, string $reference, float $amount, string $currency, ): array {            if ($method === 'bank_transfer') {
        return [
                'type' => 'bank_transfer',
                'bank_name' => config('services.manual_payments.bank_name'),
                'account_name' => config('services.manual_payments.account_name'),
                'account_number' => config('services.manual_payments.account_number'),
                'swift_code' => config('services.manual_payments.swift_code'),
                'branch' => config('services.manual_payments.branch'),
                'reference_to_include' => $reference,
                'amount_to_wire' => "{$currency} {$amount}",
            ];
        }

        return [
            'type' => 'western_union',
            'beneficiary_name' => config('services.manual_payments.wu_beneficiary'),
            'country' => 'Nepal',
            'city' => 'Kathmandu',
            'reference_to_include' => $reference,
            'amount_to_send' => "{$currency} {$amount}",
            'required_fields_for_upload' => ['mtcn', 'sender_full_name', 'sender_country', 'proof_file'],
        ];
    }

    /**
     * Submit manual payment proof receipt and payment details.
     *
     * POST /api/v1/payments/manual/proof
     */
    public function submitManualPaymentProof(SubmitManualPaymentProofRequest $request): JsonResponse
    {
        $payment = Payment::where(
            'payment_reference', $request->input('payment_reference')
        )->firstOrFail();

        if (!$payment) {
            return response()->json([
                'success' => false,
                'message' => 'Payment not found.',
            ], 404);
        }

        try {
            $details = [
                'transfer_reference' => $request->input('transfer_reference'),
                'mtcn' => $request->input('mtcn'),
                'sender_full_name' => $request->input('sender_full_name'),
                'sender_country' => $request->input('sender_country'),
            ];

            $manualDetails = $this->manualPaymentProofService->submitProof($payment, $details, $request->file('proof_file'));
            $payment->refresh();
            $payment->load(['manualPaymentDetail', 'mediaAttachments.media',]);
            $proofAttachment = $payment->mediaAttachments
                                ->where('collection', 'payment_proof')
                                ->sortByDesc('id')
                                ->first();

            return response()->json([
                'success' => true,
                'message' => 'Payment proof submitted successfully.',
                'data' => [
                    'payment_reference' => $payment->payment_reference,
                    'payment_method' => $payment->payment_method,
                    'amount' => (float) $payment->amount,
                    'currency' => $payment->currency,
                    'status' => $payment->status,
                    'manual_payment_details' => [
                        'transfer_reference' => $manualDetails->transfer_reference,
                        'mtcn' => $manualDetails->mtcn,
                        'sender_full_name' => $manualDetails->sender_full_name,
                        'sender_country' => $manualDetails->sender_country,
                    ],

                    'proof' => $proofAttachment
                        ? [
                            'file_name' => $proofAttachment->media->file_name,
                            'mime_type' => $proofAttachment->media->mime_type,
                            'file_size' => $proofAttachment->media->file_size,
                            'url' => Storage::disk(
                                        $proofAttachment->media->disk
                                    )->url(
                                        $proofAttachment->media->file_path
                                    ),
                        ]
                        : null,
                ],
            ], 201);

        } catch (InvalidArgumentException $e) {

            $status = str_contains(strtolower($e->getMessage()), 'already') ? 409 : 400;
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], $status);

        } catch (Throwable $e) {

            \Log::error(
                'Manual payment proof submission failed.',
                [
                    'payment_reference' => $request->input('payment_reference'),
                    'error' => $e->getMessage(),
                ]
            );

            return response()->json([
                'success' => false,
                'message' => 'Unable to submit payment proof.',
            ], 500);
        }
    }
}
