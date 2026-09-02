<?php

namespace App\Services\Payments;

use App\Models\Payment;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use RuntimeException;

class KhaltiPaymentService
{
    /**
     * Initiate a Khalti ePayment transaction (KPG-2 Web Checkout).
     */
    public function initiate(
        Payment $payment,
        string $returnUrl
    ): array {
        $secretKey = config('services.khalti.secret_key');
        $initiateUrl = config('services.khalti.initiate_url');

        if (!$secretKey) {
            throw new RuntimeException('Khalti secret key is not configured.');
        }

        if (!$initiateUrl) {
            throw new RuntimeException('Khalti initiation URL is not configured.');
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
            'website_url' => config('app.frontend_url'),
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

            throw $exception;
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

        $pidx = $data['pidx'] ?? null;
        $paymentUrl = $data['payment_url'] ?? null;

        if (!$pidx || !$paymentUrl) {
            Log::error('Khalti initiation response missing payment data.', [
                'payment_id' => $payment->id,
                'response'   => $data,
            ]);

            throw new RuntimeException('Khalti did not return valid checkout information.');
        }

        // Store session pidx as temporary gateway_transaction_id prior to verification
        $payment->update([
            'gateway_transaction_id' => $pidx,
            'raw_response'           => $data,
        ]);

        return [
            'payment_url'       => $paymentUrl,
            'pidx'              => $pidx,
            'gateway_amount'    => (float) $payment->gateway_amount,
            'gateway_currency'  => $payment->gateway_currency,
            'original_amount'   => (float) $payment->amount,
            'original_currency' => $payment->currency,
            'exchange_rate'     => $payment->exchange_rate ? (float) $payment->exchange_rate : null,
        ];
    }

    /**
     * Verify payment status using Khalti's Server-to-Server Lookup API.
     */
    public function verify(Payment $payment, string $pidx): array
    {
        $secretKey = config('services.khalti.secret_key');
        $lookupUrl = config('services.khalti.lookup_url', 'https://dev.khalti.com/api/v2/epayment/lookup/');

        if (!$secretKey) {
            throw new RuntimeException('Khalti secret key is not configured.');
        }

        // 1. Session Mismatch & Idempotency Safeguard
        $storedPidx = $payment->raw_response['pidx'] ?? $payment->gateway_transaction_id;

        if ($storedPidx && $storedPidx !== $pidx) {
            Log::warning('Khalti pidx mismatch detected.', [
                'payment_id'    => $payment->id,
                'expected_pidx' => $storedPidx,
                'received_pidx' => $pidx,
            ]);

            throw new RuntimeException('Khalti transaction reference mismatch.');
        }

        // 2. Perform Server-to-Server Lookup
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

            throw $exception;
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

        // 3. Strict Payload & Amount Validation
        if (!isset($lookupData['total_amount'])) {
            throw new RuntimeException('Khalti lookup response does not contain total_amount.');
        }

        $paidPaisa = (int) $lookupData['total_amount'];
        $expectedPaisa = (int) round(((float) $payment->gateway_amount) * 100);
        $status = $lookupData['status'];
        $isCompleted = (strtoupper($status) === 'COMPLETED');

        if ($isCompleted && $paidPaisa !== $expectedPaisa) {
            Log::error('Khalti paid amount mismatch.', [
                'payment_id'     => $payment->id,
                'expected_paisa' => $expectedPaisa,
                'received_paisa' => $paidPaisa,
            ]);

            throw new RuntimeException('Khalti paid amount does not match expected amount.');
        }

        // 4. Return Verification Assessment
        return [
            'is_successful'          => $isCompleted,
            'status'                 => $status,
            'gateway_transaction_id' => $lookupData['transaction_id'] ?? $pidx,
            'amount_paid_paisa'      => $paidPaisa,
            'raw_response'           => $lookupData,
        ];
    }
}