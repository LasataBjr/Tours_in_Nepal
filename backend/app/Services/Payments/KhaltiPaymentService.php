<?php

namespace App\Services\Payments;

use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use RuntimeException;

class KhaltiPaymentService
{
    /**
     * Initiate a Khalti Web Checkout (KPG-2) payment.
     */
    public function initiate(Payment $payment, string $returnUrl, string $websiteUrl): array {
        $secretKey = config('services.khalti.secret_key');
        $baseUrl = rtrim(config('services.khalti.base_url'), '/');

        if (!$secretKey) {
            throw new RuntimeException('Khalti secret key is not configured.');
        }

        if (!$baseUrl) {
            throw new RuntimeException('Khalti base URL is not configured.');
        }

        if (!$payment->gateway_amount || strtoupper($payment->gateway_currency) !== 'NPR') {
            throw new RuntimeException('Khalti payments must be submitted in NPR.');
        }

        // Khalti expects the amount in paisa (1 NPR = 100 Paisa)
        $amountInPaisa = (int) round(((float) $payment->gateway_amount) * 100);

        if ($amountInPaisa < 1000) { // Minimum threshold: NPR 10.00
            throw new RuntimeException('Khalti payment amount must be at least NPR 10.');
        }

        $payload = [
            'return_url'          => $returnUrl,
            'website_url'         => $websiteUrl,
            'amount'              => $amountInPaisa,
            'purchase_order_id'   => $payment->payment_reference,
            'purchase_order_name' => 'Tours in Nepal Booking ' . ($payment->booking?->booking_reference ?? ''),
        ];

        try {
            $response = Http::timeout(15)
                ->acceptJson()
                ->withHeaders([
                    'Authorization' => 'Key ' . $secretKey,
                    'Content-Type'  => 'application/json',
                ])
                ->post($baseUrl . '/epayment/initiate/', $payload);
        } catch (\Throwable $exception) {
            Log::error('Khalti payment initiation connection failed.', [
                'payment_id' => $payment->id,
                'error'      => $exception->getMessage(),
            ]);

            throw $exception;
        }

        if (!$response->successful()) {
            Log::error('Khalti payment initiation failed.', [
                'payment_id'  => $payment->id,
                'http_status' => $response->status(),
                'response'    => $response->body(),
            ]);

            throw new RuntimeException('Khalti payment initiation failed.');
        }

        $data = $response->json();

        if (!is_array($data) || empty($data['pidx']) || empty($data['payment_url'])) {
            Log::error('Khalti returned an invalid initiation response.', [
                'payment_id' => $payment->id,
                'response'   => $data,
            ]);

            throw new RuntimeException('Invalid response received from Khalti.');
        }

        // Store Khalti's lookup pidx in gateway_transaction_id temporarily
        $payment->update([
            'gateway_transaction_id' => $data['pidx'],
            'raw_response' => [
                'pidx'       => $data['pidx'],
                'expires_at' => $data['expires_at'] ?? null,
                'expires_in' => $data['expires_in'] ?? null,
            ],
        ]);

        return [
            'payment_url'       => $data['payment_url'],
            'pidx'              => $data['pidx'],
            'expires_at'        => $data['expires_at'] ?? null,
            'expires_in'        => $data['expires_in'] ?? null,
            'gateway_currency'  => $payment->gateway_currency,
            'gateway_amount'    => (float) $payment->gateway_amount,
            'amount_paisa'      => $amountInPaisa,
            'original_amount'   => (float) $payment->amount,
            'original_currency' => $payment->currency,
            'exchange_rate'     => $payment->exchange_rate ? (float) $payment->exchange_rate : null,
        ];
    }

    /**
     * Verify payment status using Khalti's Server-to-Server Lookup API (KPG-2).
     */
    public function verify(Payment $payment, array $callbackData): array
    {
        $secretKey = config('services.khalti.secret_key');
        $baseUrl = rtrim(config('services.khalti.base_url'), '/');

        // Extract pidx from incoming callback query parameters or saved payment model
        $pidx = $callbackData['pidx'] ?? $payment->gateway_transaction_id;

        if (!$pidx) {
            throw new RuntimeException('Missing pidx required for Khalti lookup verification.');
        }

        try {
            $response = Http::timeout(15)
                ->acceptJson()
                ->withHeaders([
                    'Authorization' => 'Key ' . $secretKey,
                    'Content-Type'  => 'application/json',
                ])
                ->post($baseUrl . '/epayment/lookup/', [
                    'pidx' => $pidx,
                ]);
        } catch (\Throwable $exception) {
            Log::error('Khalti lookup API request failed.', [
                'payment_id' => $payment->id,
                'pidx'       => $pidx,
                'error'      => $exception->getMessage(),
            ]);

            throw $exception;
        }

        if (!$response->successful()) {
            Log::error('Khalti lookup API HTTP error.', [
                'payment_id'  => $payment->id,
                'pidx'        => $pidx,
                'http_status' => $response->status(),
                'response'    => $response->body(),
            ]);

            throw new RuntimeException('Unable to verify Khalti payment with provider.');
        }

        $lookupData = $response->json();

        if (!is_array($lookupData) || empty($lookupData['status'])) {
            Log::error('Khalti returned invalid lookup data structure.', [
                'payment_id' => $payment->id,
                'response'   => $lookupData,
            ]);

            throw new RuntimeException('Khalti return data validation failed.');
        }

        $status = $lookupData['status'];
        $isCompleted = (strtoupper($status) === 'COMPLETED');

        // Khalti total_amount is returned in Paisa (1 NPR = 100 Paisa)
        $paidPaisa = (int) ($lookupData['total_amount'] ?? 0);
        $expectedPaisa = (int) round(((float) $payment->gateway_amount) * 100);

        // Security check: amount paid must match expected gateway amount
        if ($isCompleted && $paidPaisa !== $expectedPaisa) {
            Log::error('Khalti payment amount mismatch.', [
                'payment_id'     => $payment->id,
                'expected_paisa' => $expectedPaisa,
                'received_paisa' => $paidPaisa,
            ]);

            throw new RuntimeException('Payment amount mismatch during Khalti verification.');
        }

        // Store official Khalti transaction ID once completed (or keep pidx if null/pending)
        $finalTransactionId = $lookupData['transaction_id'] ?? $pidx;

        return [
            'is_successful'          => $isCompleted,
            'status'                 => $status, // Completed, Pending, User canceled, Expired, etc.
            'gateway_transaction_id' => $finalTransactionId,
            'amount_paid_paisa'      => $paidPaisa,
            'raw_response'           => $lookupData,
        ];
    }
}