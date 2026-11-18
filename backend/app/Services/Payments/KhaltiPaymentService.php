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
     *
     * This method communicates with Khalti but does not update
     * payment or booking status in the database.
     */
    public function initiate(Payment $payment, string $returnUrl): array
    {
        if ($payment->isExpired()) {
            throw new RuntimeException(
                'Cannot initiate payment for an expired transaction.'
            );
        }

        if (strtolower((string) $payment->gateway) !== 'khalti') {
            throw new RuntimeException(
                'This payment is not configured for Khalti.'
            );
        }

        $secretKey = config('services.khalti.secret_key');
        $initiateUrl = config('services.khalti.initiate_url');

        if (!$secretKey || !$initiateUrl) {
            throw new RuntimeException(
                'Khalti initiation configuration is missing.'
            );
        }

        // Khalti accepts NPR payments.
        if (strtoupper((string) $payment->gateway_currency) !== 'NPR') {
            throw new RuntimeException(
                'Khalti payments must be submitted in NPR.'
            );
        }

        if (
            $payment->gateway_amount === null ||
            !is_numeric($payment->gateway_amount)
        ) {
            throw new RuntimeException(
                'Invalid gateway payment amount.'
            );
        }

        // Convert NPR to paisa.
        $amountPaisa = (int) round(
            (float) $payment->gateway_amount * 100
        );

        if ($amountPaisa < 1000) {
            throw new RuntimeException(
                'Khalti payment amount must be at least NPR 10.'
            );
        }

        $customer = $payment->booking?->customer;
        $customerInfo = [ 'name' => $customer?->name ?: 'Customer',];

        if (!empty($customer?->email)) {
            $customerInfo['email'] = trim($customer->email);
        }

        if (!empty($customer?->phone)) {
            $phone = $this->normalizePhoneNumber($customer->phone);
            if (strlen($phone) > 16) {
                throw new RuntimeException(
                    'Customer phone number exceeds Khalti\'s 16-character limit.'
                );
            }

            if (!preg_match('/^\+?[0-9]+$/', $phone)) {
                throw new RuntimeException(
                    'Customer phone number has an invalid format.'
                );
            }
            $customerInfo['phone'] = $phone;
        }

        $payload = [
            'return_url' => $returnUrl,
            'website_url' => config(
                'app.frontend_url',
                'http://localhost:5173'
            ),
            'amount' => $amountPaisa,
            'purchase_order_id' => $payment->payment_reference,
            'purchase_order_name' => 'Tours in Nepal Booking',
            'customer_info' => $customerInfo,
        ];

        try {
            $response = Http::timeout(20)
                ->acceptJson()
                ->asJson()
                ->withHeaders([
                    'Authorization' => 'Key ' . $secretKey,
                ])
                ->post($initiateUrl, $payload);

        } catch (\Throwable $exception) {

            Log::error('Khalti initiation connection failed.', [
                'payment_id' => $payment->id,
                'payment_reference' => $payment->payment_reference,
                'error' => $exception->getMessage(),
            ]);

            throw new RuntimeException(
                'Unable to connect to Khalti.'
            );
        }

        if (!$response->successful()) {

            Log::error('Khalti initiation request failed.', [
                'payment_id' => $payment->id,
                'http_status' => $response->status(),
                'response' => $response->json() ?? $response->body(),
            ]);

            throw new RuntimeException(
                'Khalti payment initiation failed.'
            );
        }

        $data = $response->json();

        if (!is_array($data)) {
            throw new RuntimeException(
                'Invalid response received from Khalti.'
            );
        }

        $pidx = $data['pidx'] ?? null;
        $paymentUrl = $data['payment_url'] ?? null;

        if (
            !is_string($pidx) ||
            trim($pidx) === '' ||
            !is_string($paymentUrl) ||
            !filter_var($paymentUrl, FILTER_VALIDATE_URL) ||
            strtolower((string) parse_url($paymentUrl, PHP_URL_SCHEME)) !== 'https'
        ) {
            Log::error('Invalid Khalti initiation response.', [
                'payment_id' => $payment->id,
                'response' => $data,
            ]);

            throw new RuntimeException(
                'Khalti did not return valid checkout information.'
            );
        }

        /*
         * IMPORTANT:
         *
         * Do not save pidx in gateway_transaction_id.
         *
         * The controller will save:
         * gateway_payment_id = pidx
         *
         * The actual transaction ID will be stored later,
         * after successful verification.
         */

        return [
            'payment_url' => $paymentUrl,
            'pidx' => $pidx,
            'gateway_payment_id' => $pidx,
            'amount_paisa' => $amountPaisa,
            'amount' => (float) $payment->gateway_amount,
            'gateway_amount' => (float) $payment->gateway_amount,
            'gateway_currency' => $payment->gateway_currency,
            'original_amount' => (float) $payment->amount,
            'original_currency' => $payment->currency,
            'exchange_rate' => $payment->exchange_rate
                ? (float) $payment->exchange_rate
                : null,
            'raw_response' => $data,
        ];
    }


    /**
     * Verify a Khalti payment using its pidx.
     *
     * This method:
     * - Calls Khalti's lookup API.
     * - Validates payment identifiers.
     * - Validates the expected amount.
     * - Determines the gateway payment outcome.
     *
     * It DOES NOT update payment or booking status.
     */
    public function verify(Payment $payment, string $pidx): array
    {
        $pidx = trim($pidx);

        if ($pidx === '') {
            throw new RuntimeException(
                'Khalti payment identifier is required.'
            );
        }

        /*
         * Idempotency:
         * A completed payment must not be processed again.
         */
        if ($payment->status === 'completed') {

            if (
                $payment->gateway_payment_id &&
                !hash_equals(
                    (string) $payment->gateway_payment_id,
                    $pidx
                )
            ) {
                throw new RuntimeException(
                    'Khalti payment identifier mismatch.'
                );
            }

            return [
                'outcome' => 'already_completed',

                'is_successful' => true,

                'is_terminal' => true,

                'status' => 'COMPLETED',

                'transaction_id' => $payment->gateway_transaction_id,

                'amount_paid_paisa' => (int) round(
                    (float) $payment->gateway_amount * 100
                ),

                'raw_response' => null,
            ];
        }

        if (strtolower((string) $payment->gateway) !== 'khalti') {
            throw new RuntimeException(
                'This payment does not belong to Khalti.'
            );
        }

        /*
         * Validate the pidx against our stored gateway identifier.
         *
         * We deliberately do not accept an arbitrary pidx supplied
         * by the frontend or callback.
         */
        if (!$payment->gateway_payment_id) {
            throw new RuntimeException(
                'No Khalti payment identifier is associated with this payment.'
            );
        }

        if (!hash_equals(
            (string) $payment->gateway_payment_id,
            $pidx
        )) {
            Log::warning('Khalti pidx mismatch.', [
                'payment_id' => $payment->id,
                'expected_pidx' => $payment->gateway_payment_id,
                'received_pidx' => $pidx,
            ]);

            throw new RuntimeException(
                'Khalti payment identifier mismatch.'
            );
        }

        if (strtoupper((string) $payment->gateway_currency) !== 'NPR') {
            throw new RuntimeException(
                'Invalid Khalti payment currency.'
            );
        }

        $secretKey = config('services.khalti.secret_key');
        $lookupUrl = config('services.khalti.lookup_url');

        if (!$secretKey || !$lookupUrl) {
            throw new RuntimeException(
                'Khalti lookup configuration is missing.'
            );
        }

        /*
         * Request transaction details directly from Khalti.
         */
        try {

            $response = Http::timeout(20)
                ->acceptJson()
                ->asJson()
                ->withHeaders([
                    'Authorization' => 'Key ' . $secretKey,
                ])
                ->post($lookupUrl, [
                    'pidx' => $pidx,
                ]);

        } catch (\Throwable $exception) {

            Log::error('Khalti lookup connection failed.', [
                'payment_id' => $payment->id,
                'pidx' => $pidx,
                'error' => $exception->getMessage(),
            ]);

            throw new RuntimeException(
                'Unable to connect to Khalti for payment verification.'
            );
        }

        if (!$response->successful()) {

            Log::error('Khalti lookup returned an HTTP error.', [
                'payment_id' => $payment->id,
                'http_status' => $response->status(),
                'response' => $response->json() ?? $response->body(),
            ]);

            throw new RuntimeException(
                'Khalti payment lookup failed.'
            );
        }

        $lookupData = $response->json();

        if (!is_array($lookupData)) {
            throw new RuntimeException(
                'Invalid Khalti lookup response.'
            );
        }

        /*
         * Validate the returned pidx if Khalti includes it.
         */
        if (
            isset($lookupData['pidx']) &&
            !hash_equals(
                $pidx,
                (string) $lookupData['pidx']
            )
        ) {
            throw new RuntimeException(
                'Khalti lookup returned a different payment identifier.'
            );
        }

        /*
         * Validate the internal purchase order reference if returned.
         */
        if (
            isset($lookupData['purchase_order_id']) &&
            !hash_equals(
                (string) $payment->payment_reference,
                (string) $lookupData['purchase_order_id']
            )
        ) {
            Log::error('Khalti purchase order mismatch.', [
                'payment_id' => $payment->id,
                'expected_reference' => $payment->payment_reference,
                'received_reference' => $lookupData['purchase_order_id'],
            ]);

            throw new RuntimeException(
                'Khalti purchase order reference mismatch.'
            );
        }

        /*
         * Validate amount.
         *
         * Khalti returns the amount in paisa.
         */
        if (
            !isset($lookupData['total_amount']) ||
            !is_numeric($lookupData['total_amount'])
        ) {
            throw new RuntimeException(
                'Khalti lookup response does not contain a valid total amount.'
            );
        }

        $paidPaisa = (int) $lookupData['total_amount'];

        $expectedPaisa = (int) round(
            (float) $payment->gateway_amount * 100
        );

        if ($paidPaisa !== $expectedPaisa) {

            Log::error('Khalti payment amount mismatch.', [
                'payment_id' => $payment->id,
                'payment_reference' => $payment->payment_reference,
                'expected_paisa' => $expectedPaisa,
                'received_paisa' => $paidPaisa,
            ]);

            throw new RuntimeException(
                'Khalti paid amount does not match the expected amount.'
            );
        }

        /*
         * Normalize gateway status.
         */
        $gatewayStatus = strtoupper(
            trim((string) ($lookupData['status'] ?? 'UNKNOWN'))
        );

        $normalizedStatus = str_replace(
            [' ', '-'],
            '_',
            $gatewayStatus
        );

        /*
         * Determine the result without changing database state.
         */
        $outcome = match ($normalizedStatus) {

            'COMPLETED' => 'success',
            'PENDING', 'INITIATED' => 'pending',
            'FAILED' => 'failed',
            'EXPIRED' => 'cancelled',
            'CANCELED',
            'CANCELLED',
            'USER_CANCELED',
            'USER_CANCELLED' => 'cancelled',
            'REFUNDED' => 'refunded',
            default => 'unknown',
        };

        $transactionId = $lookupData['transaction_id'] ?? null;

        /*
         * A completed transaction should have its actual transaction ID
         * when the gateway supplies one. Never substitute pidx for it.
         */
        if (
            $outcome === 'success' &&
            $transactionId !== null &&
            !is_scalar($transactionId)
        ) {
            throw new RuntimeException(
                'Invalid Khalti transaction identifier.'
            );
        }

        return [
            'outcome' => $outcome,

            'is_successful' => $outcome === 'success',

            'is_terminal' => in_array(
                $outcome,
                ['success', 'failed', 'cancelled', 'refunded'],
                true
            ),

            'status' => $gatewayStatus,

            'pidx' => $pidx,

            'gateway_payment_id' => $pidx,

            'transaction_id' => $transactionId !== null
                ? (string) $transactionId
                : null,

            'amount_paid_paisa' => $paidPaisa,

            'expected_amount_paisa' => $expectedPaisa,

            'raw_response' => $lookupData,
        ];
    }

    /**
     * Normalize a phone number for Khalti.     *
     * Removes common formatting characters without changing
     * the actual phone number.
     */
    private function normalizePhoneNumber(string $phone): string
    {
        return preg_replace(
            '/[\s\-\(\)]/',
            '',
            trim($phone)
        );
    }
}
