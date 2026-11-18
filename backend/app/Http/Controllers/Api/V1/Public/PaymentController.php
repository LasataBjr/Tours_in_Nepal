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
            'gateway' => 'required|string|in:esewa,khalti',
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

        try {
            /*
            * Step 1: Create the payment record and lock the booking.
            * No external gateway request happens inside this transaction.
            */
            $payment = DB::transaction(function () use ($request) {

                $booking = Booking::where(
                    'booking_reference',
                    $request->input('booking_reference')
                )
                    ->lockForUpdate()
                    ->first();

                if (!$booking) {
                    throw new InvalidArgumentException(
                        'Booking not found.'
                    );
                }

                $this->paymentAttemptService->ensureCanCreateAttempt($booking);

                $gateway = $request->input('gateway');

                $amount = (float) $booking->total_amount;
                $currency = strtoupper($booking->currency);

                $gatewayCurrency = match ($gateway) {
                    'esewa', 'khalti' => 'NPR',
                    default => $currency,
                };

                $gatewayAmount = $amount;
                $exchangeRate = 1.000000;
                $baseExchangeRate = 1.000000;
                $fxBufferPercent = 0.00;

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

                $paymentReference = 'PAY-' .
                    strtoupper(Str::random(4)) . '-' .
                    $booking->booking_reference;

                $payment = Payment::create([
                    'booking_id' => $booking->id,
                    'gateway' => $gateway,
                    'payment_method' => $gateway,
                    'payment_reference' => $paymentReference,

                    'amount' => $amount,
                    'currency' => $currency,

                    'gateway_amount' => $gatewayAmount,
                    'gateway_currency' => $gatewayCurrency,

                    'base_exchange_rate' => $baseExchangeRate,
                    'fx_buffer_percent' => $fxBufferPercent,
                    'exchange_rate' => $exchangeRate,

                    'status' => 'pending',
                    'raw_response' => null,

                    'expires_at' => now()->addMinutes(
                        (int) config(
                            'services.payments.attempt_expiry_minutes',
                            15
                        )
                    ),
                ]);

                if ($booking->status !== 'awaiting_payment') {
                    $booking->update([
                        'status' => 'awaiting_payment',
                    ]);
                }

                return $payment;
            });

            /*
            * Step 2: Contact the gateway after the transaction commits.
            */
            if ($payment->gateway === 'esewa') {
                $checkoutData = $this->esewaPaymentService->initiate(
                    $payment,
                    $request->input('success_url'),
                    $request->input('cancel_url')
                );
            } else {
                $checkoutData = $this->khaltiPaymentService->initiate(
                    $payment,
                    route('payments.khalti.callback')
                );

                $payment->update([
                    'gateway_payment_id' => $checkoutData['gateway_payment_id'],
                    'raw_response' => $checkoutData['raw_response'] ?? null,
                ]);
            }

            return response()->json([
                'success' => true,
                'message' => ucfirst($payment->gateway) .
                    ' payment checkout initialized successfully.',
                'data' => array_merge([
                    'payment_reference' => $payment->payment_reference,
                    'gateway' => $payment->gateway,
                    'original_amount' => (float) $payment->amount,
                    'original_currency' => $payment->currency,
                    'converted_gateway_amount' => (float) $payment->gateway_amount,
                    'gateway_currency' => $payment->gateway_currency,
                    'exchange_rate' => (float) $payment->exchange_rate,
                ], $checkoutData),
            ], 201);

        } catch (InvalidArgumentException $e) {

            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 422);

        } catch (Throwable $e) {

            Log::error('Payment initiation failed.', [
                'booking_reference' => $request->input('booking_reference'),
                'gateway' => $request->input('gateway'),
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Unable to initialize payment. Please check your booking payment status before retrying.',
            ], 502);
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
        $frontendUrl = rtrim(
            config('app.frontend_url', 'http://localhost:5173'),
            '/'
        );

        // pidx identifies the Khalti payment session.
        $pidx = trim((string) $request->query('pidx', ''));

        if ($pidx === '') {
            Log::warning('Khalti callback received without pidx.');

            return redirect(
                "{$frontendUrl}/payment/failed?reason=missing_pidx"
            );
        }

        // Find payment using the stored Khalti pidx.
        $payment = Payment::where('gateway', 'khalti')
            ->where('gateway_payment_id', $pidx)
            ->with('booking')
            ->first();

        if (!$payment) {
            Log::warning('Khalti callback payment not found.', [
                'pidx' => $pidx,
            ]);

            return redirect(
                "{$frontendUrl}/payment/failed?reason=payment_not_found"
            );
        }

        // Resolve booking reference directly from the database.
        $bookingReference = DB::table('bookings')
            ->where('id', $payment->booking_id)
            ->value('booking_reference');

        if (!$bookingReference) {
            Log::error('Booking reference missing for Khalti payment.', [
                'payment_id' => $payment->id,
                'payment_reference' => $payment->payment_reference,
                'booking_id' => $payment->booking_id,
            ]);

            return redirect(
                "{$frontendUrl}/payment/pending?"
                . http_build_query([
                    'payment_reference' => $payment->payment_reference,
                    'status' => 'booking_reference_missing',
                ])
            );
        }

        // Completed payments must never be processed again.
       if ($payment->status === 'completed') {
            return redirect(
                "{$frontendUrl}/payment/success?"
                . http_build_query([
                    'payment_reference' => $payment->payment_reference,
                    'booking_reference' => $bookingReference,
                ])
            );
        }

        /*
        * IMPORTANT:
        * Do not trust the status query parameter.
        * Always ask Khalti to verify the payment.
        */
        try {
            $verification = $this->khaltiPaymentService->verify(
                $payment,
                $pidx
            );

            $outcome = $verification['outcome'] ?? 'unknown';

            /*
            * Update payment state under a database lock.
            */
            $result = DB::transaction(function () use (
                $payment,
                $verification,
                $outcome
            ) {
                $lockedPayment = Payment::where('id', $payment->id)
                    ->lockForUpdate()
                    ->with('booking')
                    ->first();

                if (!$lockedPayment) {
                    throw new \RuntimeException(
                        'Payment record could not be found.'
                    );
                }

                // Another callback may already have completed it.
                if ($lockedPayment->status === 'completed') {
                    return 'completed';
                }

                if ($outcome === 'success') {
                    $lockedPayment->update([
                        'status' => 'completed',
                        'gateway_transaction_id' =>
                            $verification['transaction_id'],
                        'paid_at' => now(),
                        'raw_response' => $verification['raw_response'],
                    ]);

                    if ($lockedPayment->booking) {
                        $lockedPayment->booking->update([
                            'status' => 'confirmed',
                        ]);
                    }

                    return 'completed';
                }

                if ($outcome === 'failed') {
                    $lockedPayment->update([
                        'status' => 'failed',
                        'raw_response' => $verification['raw_response'],
                    ]);

                    return 'failed';
                }

                if ($outcome === 'cancelled') {
                    $lockedPayment->update([
                        'status' => 'cancelled',
                        'raw_response' => $verification['raw_response'],
                    ]);

                    return 'cancelled';
                }

                if ($outcome === 'refunded') {
                    $lockedPayment->update([
                        'status' => 'refunded',
                        'raw_response' => $verification['raw_response'],
                    ]);

                    return 'refunded';
                }

                // Pending or unknown: do not mark as failed.
                return 'pending';
            });

            $reference = urlencode($payment->payment_reference);

            return match ($result) {
                'completed' => redirect(
                    "{$frontendUrl}/payment/success?"
                    . http_build_query([
                        'payment_reference' => $payment->payment_reference,
                        'booking_reference' => $payment->booking?->booking_reference,
                    ])
                ),

                'failed', 'cancelled' => redirect(
                    "{$frontendUrl}/payment/failed?payment_reference={$reference}"
                    . '&status=' . urlencode($result)
                ),

                'refunded' => redirect(
                    "{$frontendUrl}/payment/failed?payment_reference={$reference}"
                    . '&status=refunded'
                ),

                'pending' => redirect(
                    "{$frontendUrl}/payment/pending?"
                    . http_build_query([
                        'payment_reference' => $payment->payment_reference,
                        'booking_reference' => $bookingReference,
                        'status' => 'verification_pending',
                    ])
                ),

                default => redirect(
                    "{$frontendUrl}/payment/pending?payment_reference={$reference}"
                    . '&status=pending'
                ),
            };

        } catch (Throwable $exception) {

            Log::error('Khalti callback verification failed.', [
                'payment_id' => $payment->id,
                'payment_reference' => $payment->payment_reference,
                'pidx' => $pidx,
                'error' => $exception->getMessage(),
            ]);

            /*
            * Do not mark the payment failed.
            * The lookup may have failed temporarily.
            */
            return redirect(
                "{$frontendUrl}/payment/pending?"
                . http_build_query([
                    'payment_reference' => $payment->payment_reference,
                    'booking_reference' => $payment->booking?->booking_reference,
                    'status' => 'verification_pending',
                ])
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
    public function submitManualPaymentProof(SubmitManualPaymentProofRequest $request): JsonResponse {
    try {
        $details = [
            'transfer_reference' => $request->input('transfer_reference'),
            'mtcn' => $request->input('mtcn'),
            'sender_full_name' => $request->input('sender_full_name'),
            'sender_country' => $request->input('sender_country'),
        ];

        $manualDetails = $this->manualPaymentProofService->submitProof(
            $request->input('booking_reference'),
            $request->input('payment_reference'),
            $details,
            $request->file('proof_file')
        );

        $payment = Payment::where(
            'payment_reference',
            $request->input('payment_reference')
        )
            ->with([
                'manualPaymentDetail',
                'mediaAttachments.media',
            ])
            ->firstOrFail();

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
                    ]
                    : null,
            ],
        ], 201);

    } catch (InvalidArgumentException $e) {

        $status = str_contains(
            strtolower($e->getMessage()),
            'already'
        ) ? 409 : 400;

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