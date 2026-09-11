<?php

namespace App\Services\Payments;

use App\Models\Payment;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use RuntimeException;

class KhaltiPaymentService
{
    /**
     * Initiate a Khalti ePayment checkout session.
     */
    public function initiate(Payment $payment, string $returnUrl): array 
    {
        if ($payment->isExpired()) {
            throw new RuntimeException('Cannot initiate payment for an expired transaction.');
        }

        $secretKey   = config('services.khalti.secret_key');
        $initiateUrl = config('services.khalti.initiate_url');

        if (!$secretKey || !$initiateUrl) {
            throw new RuntimeException('Khalti configuration (secret_key or initiate_url) is missing.');
        }

        if (strtoupper((string) $payment->gateway_currency) !== 'NPR') {
            throw new RuntimeException('Khalti payments must be submitted in NPR.');
        }

        $amountPaisa = (int) round(((float) $payment->gateway_amount) * 100);

        if ($amountPaisa < 1000) {
            throw new RuntimeException('Khalti payment amount must be at least NPR 10.');
        }

        $payload = [
            'return_url'          => $returnUrl,
            'website_url'         => config('app.frontend_url', 'http://localhost:5173'),
            'amount'              => $amountPaisa,
            'purchase_order_id'   => $payment->payment_reference,
            'purchase_order_name' => 'Tours in Nepal Booking',
            'customer_info'       => [
                'name'  => $payment->booking?->customer?->name ?? 'Customer',
                'email' => $payment->booking?->customer?->email ?? '',
                'phone' => $payment->booking?->customer?->phone ?? '',
            ],
        ];

        try {
            $response = Http::timeout(20)
                ->acceptJson()
                ->withHeaders([
                    'Authorization' => 'Key ' . $secretKey,
                    'Content-Type'  => 'application/json',
                ])
                ->post($initiateUrl, $payload);
        } catch (\Throwable $exception) {
            Log::error('Khalti payment initiation connection failed.', [
                'payment_id'        => $payment->id,
                'payment_reference' => $payment->payment_reference,
                'error'             => $exception->getMessage(),
            ]);

            throw new RuntimeException('Unable to connect to Khalti.');
        }

        if (!$response->successful()) {
            Log::error('Khalti payment initiation failed.', [
                'payment_id'        => $payment->id,
                'payment_reference' => $payment->payment_reference,
                'http_status'       => $response->status(),
                'response'          => $response->json() ?? $response->body(),
            ]);

            throw new RuntimeException('Khalti payment initiation failed.');
        }

        $data = $response->json();

        if (!is_array($data)) {
            throw new RuntimeException('Invalid response received from Khalti.');
        }

        $pidx       = $data['pidx'] ?? null;
        $paymentUrl = $data['payment_url'] ?? null;

        if (!$pidx || !$paymentUrl) {
            Log::error('Khalti initiation response missing payment data.', [
                'payment_id' => $payment->id,
                'response'   => $data,
            ]);

            throw new RuntimeException('Khalti did not return valid checkout information.');
        }

        // Store initiation attempt history safely
        $existingRaw                 = $payment->raw_response ?? [];
        $existingRaw['initiations'][] = array_merge($data, ['initiated_at' => now()->toIso8601String()]);

        $payment->update([
            'gateway_transaction_id' => $pidx,
            'raw_response'           => $existingRaw,
        ]);

        return [
            'payment_url'       => $paymentUrl,
            'pidx'              => $pidx,
            'amount'            => (float) $payment->gateway_amount,
            'gateway_amount'    => (float) $payment->gateway_amount,
            'gateway_currency'  => $payment->gateway_currency,
            'original_amount'   => (float) $payment->amount,
            'original_currency' => $payment->currency,
            'exchange_rate'     => $payment->exchange_rate ? (float) $payment->exchange_rate : null,
        ];
    }

    /**
     * Verify a Khalti payment using the pidx and update model state.
     */
    public function verify(Payment $payment, string $pidx): array 
    {
        // IDEMPOTENCY GUARD: Return early if already completed
        if (strtolower((string) $payment->status) === 'completed') {
            return [
                'is_successful'     => true,
                'status'            => 'COMPLETED',
                'transaction_id'    => $payment->gateway_transaction_id,
                'amount_paid_paisa' => (int) round(((float) $payment->gateway_amount) * 100),
                'raw_response'      => $payment->raw_response,
            ];
        }

        // EXPIRATION GUARD
        if ($payment->isExpired()) {
            Log::warning('Khalti verification attempted on expired payment.', ['payment_id' => $payment->id]);
            return [
                'is_successful' => false,
                'status'        => 'EXPIRED',
            ];
        }

        // TRANSACTION BINDING GUARD
        if ($payment->gateway_transaction_id && !hash_equals(
            (string) $payment->gateway_transaction_id,
            (string) $pidx
        )
        ) {
            Log::warning('Khalti pidx mismatch.', [
                'payment_id' => $payment->id,
                'expected'   => $payment->gateway_transaction_id,
                'received'   => $pidx,
            ]);

            return [
                'is_successful' => false,
                'status'        => 'INVALID_TRANSACTION',
            ];
        }

        $secretKey = config('services.khalti.secret_key');
        $lookupUrl = config('services.khalti.lookup_url');

        if (!$secretKey || !$lookupUrl) {
            throw new RuntimeException('Khalti lookup configuration is missing.');
        }

        try {
            $response = Http::timeout(20)
                ->acceptJson()
                ->withHeaders([
                    'Authorization' => 'Key ' . $secretKey,
                    'Content-Type'  => 'application/json',
                ])
                ->post($lookupUrl, [
                    'pidx' => $pidx,
                ]);
        } catch (\Throwable $exception) {
            Log::error('Khalti lookup request failed.', [
                'payment_id' => $payment->id,
                'pidx'       => $pidx,
                'error'      => $exception->getMessage(),
            ]);
            throw new RuntimeException('Unable to connect to Khalti for payment verification.');
        }

        if (!$response->successful()) {
            Log::error('Khalti lookup returned HTTP error.', [
                'payment_id'  => $payment->id,
                'pidx'        => $pidx,
                'http_status' => $response->status(),
                'response'    => $response->json() ?? $response->body(),
            ]);

            throw new RuntimeException('Khalti payment lookup failed.');
        }

        $lookupData = $response->json();

        if (!is_array($lookupData) || empty($lookupData['status'])) {
            throw new RuntimeException('Khalti lookup response validation failed.');
        }

        if (!isset($lookupData['total_amount'])) {
            throw new RuntimeException('Khalti lookup response does not contain total_amount.');
        }

        $status      = strtoupper((string) $lookupData['status']);
        $isCompleted = $status === 'COMPLETED';

        $paidPaisa     = (int) $lookupData['total_amount'];
        $expectedPaisa = (int) round(((float) $payment->gateway_amount) * 100);

        if ($isCompleted && $paidPaisa !== $expectedPaisa) {
            Log::error('Khalti paid amount mismatch.', [
                'payment_id'        => $payment->id,
                'payment_reference' => $payment->payment_reference,
                'expected_paisa'    => $expectedPaisa,
                'received_paisa'    => $paidPaisa,
            ]);
            throw new RuntimeException('Khalti paid amount does not match expected amount.');
        }

        // Save raw response and update state if completed
        $existingRaw            = $payment->raw_response ?? [];
        $existingRaw['lookups'][] = array_merge($lookupData, ['checked_at' => now()->toIso8601String()]);

        if ($isCompleted) {
            $payment->fill([
                'gateway_transaction_id' => $lookupData['transaction_id'] ?? $pidx,
                'status'                 => 'completed',
                'paid_at'                => now(),
                'raw_response'           => $existingRaw,
            ]);
            $payment->save();
        } else {
            $payment->update(['raw_response' => $existingRaw]);
        }

        return [
            'is_successful'     => $isCompleted,
            'status'            => $status,
            'transaction_id'    => $lookupData['transaction_id'] ?? $pidx,
            'amount_paid_paisa' => $paidPaisa,
            'raw_response'      => $lookupData,
        ];
    }
}