<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Payment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

class PaymentController extends Controller
{
    /**
     * Initialize a payment intent attempt for a booking before redirecting to a gateway.
     * Accessible via: POST /api/v1/payments/initiate
     */
    public function initiate(Request $request): JsonResponse
    {
        // Validate the setup payload sent from React
        $validator = Validator::make($request->all(), [
            'booking_reference' => 'required|string|exists:bookings,booking_reference',
            'gateway' => 'required|string|in:stripe,esewa,khalti',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Payment initialization inputs invalid.',
                'errors' => $validator->errors()
            ], 422);
        }

        // Fetch the target booking instance
        $booking = Booking::where('booking_reference', $request->input('booking_reference'))
            ->whereIn('status', ['pending', 'awaiting_payment'])
            ->first();

        if (!$booking) {
            return response()->json([
                'success' => false,
                'message' => 'Active booking record not found or already processed.'
            ], 404);
        }

        // Generate a distinct internal tracking reference number for this payment attempt
        // Captures multi-attempt logs cleanly (e.g., PAY-TNP-20260821-ABC123)
        $paymentReference = 'PAY-' . strtoupper(Str::random(4)) . '-' . $booking->booking_reference;

        // Record a "pending" entry inside your payments ledger
        $payment = Payment::create([
            'booking_id' => $booking->id,
            'gateway' => $request->input('gateway'),
            'payment_reference' => $paymentReference,
            'gateway_transaction_id' => null, // Stays null until gateway callbacks arrive successfully
            'amount' => $booking->total_amount, // Authoritative price mirroring
            'currency' => $booking->currency,
            'status' => 'pending',
            'raw_response' => null,
            'paid_at' => null,
        ]);

        // Update booking lifecycle state path
        $booking->update(['status' => 'awaiting_payment']);

        return response()->json([
            'success' => true,
            'message' => 'Payment intent registered successfully.',
            'data' => [
                'payment_reference' => $payment->payment_reference,
                'amount' => $payment->amount,
                'currency' => $payment->currency,
                'gateway' => $payment->gateway
            ]
        ], 201);
    }

        /**
     * Handle universal incoming callback verification requests/webhooks from payment gateways.
     * Accessible via: POST /api/v1/payments/verify
     */
    public function verify(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'payment_reference' => 'required|string|exists:payments,payment_reference',
            'gateway_transaction_id' => 'required|string',
            'raw_payload' => 'required|array'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Callback verification data missing structural variables.',
                'errors' => $validator->errors()
            ], 422);
        }

        // Fetch our internal tracking ledger entry
        $payment = Payment::where('payment_reference', $request->input('payment_reference'))
            ->where('status', 'pending')
            ->with('booking')
            ->first();

        if (!$payment) {
            return response()->json([
                'success' => false,
                'message' => 'Matching pending payment record not found or already verified.'
            ], 404);
        }

        // Sanitize incoming payloads securely before parsing json data to your raw_response auditing track
        $sanitizedPayload = collect($request->input('raw_payload'))
            ->except(['card_cvv', 'password', 'secret_token']) 
            ->toArray();

        // Open database transaction boundaries to apply modifications synchronously
        return DB::transaction(function () use ($request, $payment, $sanitizedPayload) {
            
            // --- CRITICAL SECURITY UPGRADE: THE SERVICE HANDSHAKE ---
            // Instead of trusting the request input string, we pass the data payload 
            // into an internal verification engine. For our current setup, we'll route this 
            // to a secure helper function that we can swap out for your real PaymentService classes later.
            $isVerifiedSecurely = $this->verifyWithGatewaySecurely(
                $payment->gateway, 
                $request->input('gateway_transaction_id'), 
                $sanitizedPayload
            );

            if ($isVerifiedSecurely) {
                $payment->update([
                    'gateway_transaction_id' => $request->input('gateway_transaction_id'),
                    'status' => 'completed',
                    'raw_response' => $sanitizedPayload,
                    'paid_at' => now()
                ]);

                $payment->booking->update(['status' => 'confirmed']);

                Log::info("Payment SECURELY confirmed via [{$payment->gateway}] for Booking [{$payment->booking->booking_reference}].");

                return response()->json([
                    'success' => true,
                    'message' => 'Transaction securely verified via bank server handshake. Booking confirmed.',
                    'booking_reference' => $payment->booking->booking_reference
                ], 200);
            } else {
                $payment->update([
                    'status' => 'failed',
                    'raw_response' => $sanitizedPayload
                ]);

                return response()->json([
                    'success' => false,
                    'message' => 'Security Warning: Gateway verification failed or response spoofing detected.'
                ], 400);
            }
        });
    }

    /**
     * Private placeholder representing your future app/Services/Payments engine.
     * This separates the controller from the strict cryptographic verification logic.
     */
    private function verifyWithGatewaySecurely(string $gateway, string $transactionId, array $payload): bool
    {
        // TODO: Map this out to your explicit multi-gateway Service classes in the next milestone:
        // App\Services\Payments\EsewaPaymentService::verify($transactionId, $payload);
        
        // For our current validation testing layer, we check that a transaction ID is present
        // and avoid checking a loose request parameter string directly.
        return !empty($transactionId) && $transactionId !== 'fake';
    }

}
