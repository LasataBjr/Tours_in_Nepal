<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Payment;
use App\Services\Payments\EsewaPaymentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class PaymentController extends Controller
{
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
     * Gateway-specific service
     *      ↓
     * Return checkout/redirect data
     */
    public function initiate(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'booking_reference' => [
                'required',
                'string',
                'exists:bookings,booking_reference',
            ],

            'gateway' => [
                'required',
                'string',
                'in:stripe,esewa,khalti',
            ],

            'success_url' => [
                'required',
                'url',
            ],

            'cancel_url' => [
                'required',
                'url',
            ],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Payment initialization inputs are invalid.',
                'errors' => $validator->errors(),
            ], 422);
        }

        /*
         * Only bookings that still require payment may create
         * a new payment attempt.
         */
        $booking = Booking::where(
                'booking_reference',
                $request->input('booking_reference')
            )
            ->whereIn('status', [
                'pending',
                'awaiting_payment',
            ])
            ->first();

        if (!$booking) {
            return response()->json([
                'success' => false,
                'message' => 'Active booking record not found or payment has already been processed.',
            ], 404);
        }

        /*
         * Prevent creating another payment attempt if this booking
         * already has a completed payment.
         */
        $completedPaymentExists = Payment::where('booking_id', $booking->id)
            ->where('status', 'completed')
            ->exists();

        if ($completedPaymentExists) {
            return response()->json([
                'success' => false,
                'message' => 'This booking already has a completed payment.',
            ], 409);
        }

        return DB::transaction(function () use ($request, $booking) {

            /*Internal payment reference.             
             * This identifies OUR payment attempt.
             * It is different from the gateway transaction ID.*/
            $paymentReference =
                'PAY-' .
                strtoupper(Str::random(4)) .
                '-' .
                $booking->booking_reference;

            /*Create the financial ledger entry first.
             * At this stage:
             * status = pending
             * gateway_transaction_id = null
             * paid_at = null*/
            $payment = Payment::create([
                'booking_id' => $booking->id,
                'gateway' => $request->input('gateway'),
                'payment_reference' => $paymentReference,
                'gateway_transaction_id' => null,
                'amount' => $booking->total_amount,
                'currency' => $booking->currency,
                'status' => 'pending',
                'raw_response' => null,
                'paid_at' => null,
            ]);

            /** Once a payment attempt exists, the booking enters
             * the awaiting_payment state.*/
            if ($booking->status !== 'awaiting_payment') {
                $booking->update([
                    'status' => 'awaiting_payment',
                ]);
            }

            /* Gateway-specific initialization.
             *IMPORTANT:
             * Controller does not implement eSewa's cryptographic
             * or API logic. That belongs inside the service.*/
            switch ($payment->gateway) {

                case 'esewa':

                    $gatewayService = new EsewaPaymentService();

                    $checkoutData = $gatewayService->initiate(
                        $payment,
                        $request->input('success_url'),
                        $request->input('cancel_url')
                    );

                    return response()->json([
                        'success' => true,
                        'message' => 'eSewa payment checkout initialized successfully.',
                        'data' => array_merge(
                            [
                                'payment_reference' =>
                                    $payment->payment_reference,

                                'amount' =>
                                    (float) $payment->amount,

                                'currency' =>
                                    $payment->currency,

                                'gateway' =>
                                    $payment->gateway,
                            ],
                            $checkoutData
                        ),
                    ], 201);

                case 'khalti':

                    /* Service will be implemented later.*/
                    return response()->json([
                        'success' => false,
                        'message' => 'Khalti payment gateway integration is not configured yet.',
                    ], 501);

                case 'stripe':

                    /*Stripe service will be implemented later.*/
                    return response()->json([
                        'success' => false,
                        'message' => 'Stripe payment gateway integration is not configured yet.',
                    ], 501);

                default:

                    /*This should never be reached because of
                     * validation, but keeping a defensive boundary
                     * is good practice.*/
                    return response()->json([
                        'success' => false,
                        'message' => 'Unsupported payment gateway.',
                    ], 422);
            }
        });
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
            $decodedData = json_decode(
                base64_decode($encodedData),
                true
            );

            if (!is_array($decodedData)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid gateway callback payload.',
                ], 422);
            }

            $paymentReference =
                $decodedData['transaction_uuid'] ?? null;
            $transactionId =
                $decodedData['transaction_code'] ?? null;

            if (!$paymentReference || !$transactionId) {
                return response()->json([
                    'success' => false,
                    'message' => 'Required gateway transaction identifiers are missing.',
                ], 422);
            }

            $payment = Payment::where(
                    'payment_reference',
                    $paymentReference
                )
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
            return $this->processGatewayVerification(
                $payment,
                $request,
                $transactionId,
                $decodedData
            );
        }

        /*--------------------- Development / testing lane ----------------------
         *This allows Postman testing before the actual gateway
         * integration is completely implemented. */
        $validator = Validator::make($request->all(), [
            'payment_reference' => [
                'required',
                'string',
                'exists:payments,payment_reference',
            ],

            'gateway_transaction_id' => [
                'required',
                'string',
                'max:100',
            ],

            'raw_payload' => [
                'required',
                'array',
            ],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Payment verification payload is invalid.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $payment = Payment::where(
                'payment_reference',
                $request->input('payment_reference')
            )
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

        return $this->processGatewayVerification(
            $payment,
            $request,
            $transactionId,
            $payload
        );
    }


    /* Process the result returned by a gateway-specific
     * verification service.
     * This keeps the main verify() method clean and makes it easier
     * to add more gateways later. */
    private function processGatewayVerification(
        Payment $payment,
        Request $request,
        string $transactionId,
        array $payload
    ): JsonResponse {

        /** Remove sensitive values before storing gateway response.
         * Never store CVV, passwords, secret tokens, etc.*/
        $sanitizedPayload = collect($payload)
            ->except([
                'card_cvv',
                'cvv',
                'password',
                'secret_token',
                'api_secret',
            ])
            ->toArray();


        return DB::transaction(function () use (
            $payment,
            $request,
            $transactionId,
            $sanitizedPayload
        ) {

            /* Gateway-specific verification. */
            $isVerifiedSecurely =
                $this->verifyWithGatewaySecurely(
                    $payment,
                    $request,
                    $transactionId,
                    $sanitizedPayload
                );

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
                if ( $payment->booking && $payment->booking->status !== 'confirmed') {
                    $payment->booking->update([
                        'status' => 'confirmed',
                    ]);
                    Log::info(
                        "Payment confirmed via [{$payment->gateway}] " .
                        "for Booking [{$payment->booking->booking_reference}]."
                    );
                }

                return response()->json([
                    'success' => true,
                    'message' =>
                        'Payment successfully verified and booking confirmed.',
                    'data' => [
                        'payment_reference' =>
                            $payment->payment_reference,

                        'gateway_transaction_id' =>
                            $transactionId,

                        'status' =>
                            'completed',

                        'booking_reference' =>
                            $payment->booking?->booking_reference,

                        'booking_status' =>
                            $payment->booking?->status,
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

            Log::warning(
                "Payment verification failed for " .
                "[{$payment->payment_reference}] via " .
                "[{$payment->gateway}]."
            );

            return response()->json([
                'success' => false,
                'message' =>
                    'Payment gateway verification failed. Payment was not completed.',
                'data' => [
                    'payment_reference' =>
                        $payment->payment_reference,

                    'status' =>
                        'failed',

                    'booking_reference' =>
                        $payment->booking?->booking_reference,

                    'booking_status' =>
                        $payment->booking?->status,
                ],
            ], 400);
        });
    }


    /*Gateway verification dispatcher.
     * This controller decides WHICH service should perform
     * verification. The service decides HOW verification works.  */
    private function verifyWithGatewaySecurely(
        Payment $payment,
        Request $request,
        string $transactionId,
        array $payload
    ): bool {

        switch ($payment->gateway) {
            case 'esewa':

                $gatewayService = new EsewaPaymentService();

                return $gatewayService->verify(
                    $request,
                    $payment
                );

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
}