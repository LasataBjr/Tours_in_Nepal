<?php

namespace App\Services\Payments;

use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use RuntimeException;
use Throwable;

class EsewaPaymentService
{
    /**
     * Initialize an eSewa ePay V2 payment.
     *
     * This method does not save or update the Payment model.
     */
    public function initiate(Payment $payment, string $successUrl, string $cancelUrl): array {
        if ($payment->isExpired()) {
            throw new RuntimeException(
                'Cannot initiate payment for an expired transaction.'
            );
        }

        if ($payment->gateway !== 'esewa') {
            throw new RuntimeException('Invalid payment gateway.');
        }

        $productCode = config('services.esewa.product_code');
        $paymentUrl = config('services.esewa.payment_url');

        if (!$productCode || !$paymentUrl) {
            throw new RuntimeException(
                'eSewa configuration is missing.'
            );
        }

        if (
            $payment->gateway_amount === null ||
            $payment->gateway_currency === null
        ) {
            throw new RuntimeException(
                'Gateway amount and currency are required.'
            );
        }

        if (strtoupper($payment->gateway_currency) !== 'NPR') {
            throw new RuntimeException(
                'eSewa payments must be processed in NPR.'
            );
        }

        if (
            !is_numeric($payment->gateway_amount) ||
            (float) $payment->gateway_amount <= 0
        ) {
            throw new RuntimeException(
                'Invalid eSewa payment amount.'
            );
        }

        $transactionUuid = (string) $payment->payment_reference;

        // eSewa accepts alphanumeric characters and hyphens.
        if (!preg_match('/^[A-Za-z0-9-]+$/', $transactionUuid)) {
            throw new RuntimeException(
                'The payment reference contains characters not supported by eSewa.'
            );
        }

        $totalAmount = number_format(
            (float) $payment->gateway_amount,
            2,
            '.',
            ''
        );

        $signedFieldNames = 'total_amount,transaction_uuid,product_code';

        $signature = $this->generateSignature([
            'total_amount' => $totalAmount,
            'transaction_uuid' => $transactionUuid,
            'product_code' => $productCode,
        ]);

        return [
            'payment_url' => $paymentUrl,

            'form_data' => [
                'amount' => $totalAmount,
                'tax_amount' => '0',
                'total_amount' => $totalAmount,
                'transaction_uuid' => $transactionUuid,
                'product_code' => $productCode,
                'product_service_charge' => '0',
                'product_delivery_charge' => '0',
                'success_url' => $successUrl,
                'failure_url' => $cancelUrl,
                'signed_field_names' => $signedFieldNames,
                'signature' => $signature,
            ],

            'payment_reference' => $transactionUuid,
            'gateway_amount' => (float) $payment->gateway_amount,
            'gateway_currency' => $payment->gateway_currency,
            'original_amount' => (float) $payment->amount,
            'original_currency' => $payment->currency,
            'exchange_rate' => $payment->exchange_rate
                ? (float) $payment->exchange_rate
                : null,
        ];
    }

    /**
     * Verify an eSewa callback and independently check the transaction
     * through eSewa's server-to-server Status Check API.
     *
     * This method does not update the Payment model.
     */
    public function verify(Request $request, Payment $payment): array
    {
        if ($payment->gateway !== 'esewa') {
            throw new RuntimeException('Invalid payment gateway.');
        }

        $callback = $this->readCallbackPayload($request);

        /*
         * The callback is useful for checking the response's integrity,
         * but it is not the final source of payment status.
         *
         * We still perform the server-to-server status check using the
         * payment reference stored in our own database.
         */
        $callbackValid = false;

        if ($callback['payload'] !== null) {
            $callbackValid = $this->verifyCallbackPayload(
                $callback['payload'],
                $payment
            );

            if (!$callbackValid) {
                Log::warning('eSewa callback validation failed.', [
                    'payment_id' => $payment->id,
                    'callback_error' => $callback['error'],
                ]);
            }
        } elseif ($callback['error'] !== null) {
            Log::warning('Invalid eSewa callback payload.', [
                'payment_id' => $payment->id,
                'callback_error' => $callback['error'],
            ]);
        }

        /*
         * Always check the transaction against eSewa using our own
         * payment reference. Do not trust callback status alone.
         */
        $gatewayResult = $this->checkTransactionStatus($payment);

        $status = $gatewayResult['status'];

        $outcome = match ($status) {
            'COMPLETE' => 'success',

            'PENDING', 'AMBIGUOUS' => 'pending',

            'NOT_FOUND', 'CANCELED', 'CANCELLED' => 'cancelled',

            'FULL_REFUND' => 'refunded',

            // A partial refund requires separate reconciliation.
            'PARTIAL_REFUND' => 'review_required',

            default => 'unknown',
        };

        return [
            'success' => $outcome === 'success',
            'is_successful' => $outcome === 'success',

            'outcome' => $outcome,
            'is_terminal' => in_array(
                $outcome,
                ['success', 'cancelled', 'refunded', 'review_required'],
                true
            ),

            'gateway' => 'esewa',
            'gateway_status' => $status,

            'payment_reference' => $payment->payment_reference,
            'transaction_id' => $gatewayResult['ref_id'],

            'expected_amount' => $gatewayResult['expected_amount'],
            'verified_amount' => $gatewayResult['verified_amount'],
            'currency' => 'NPR',

            'callback_signature_valid' => $callbackValid,
            'callback_payload' => $callback['payload'],

            'raw_response' => [
                'callback' => $callback['payload'],
                'status_api' => $gatewayResult['raw_response'],
            ],
        ];
    }

    /**
     * Decode the Base64 callback payload.
     *
     * Laravel/PHP may decode a '+' in a query parameter as a space,
     * so restore spaces before strict Base64 decoding.
     */
    private function readCallbackPayload(Request $request): array
    {
        $encodedData = $request->input('data');

        if (!is_string($encodedData) || $encodedData === '') {
            return [
                'payload' => null,
                'error' => 'Missing callback data.',
            ];
        }

        $encodedData = str_replace(' ', '+', $encodedData);

        $decodedJson = base64_decode($encodedData, true);

        if ($decodedJson === false) {
            return [
                'payload' => null,
                'error' => 'Invalid Base64 callback data.',
            ];
        }

        $payload = json_decode($decodedJson, true);

        if (!is_array($payload)) {
            return [
                'payload' => null,
                'error' => 'Invalid callback JSON.',
            ];
        }

        return [
            'payload' => $payload,
            'error' => null,
        ];
    }

    /**
     * Validate callback fields, merchant identity, amount and signature.
     */
    private function verifyCallbackPayload(
        array $payload,
        Payment $payment
    ): bool {
        $productCode = config('services.esewa.product_code');
        $secretKey = config('services.esewa.secret_key');

        if (!$productCode || !$secretKey) {
            return false;
        }

        $signedFieldNames = $payload['signed_field_names'] ?? null;
        $receivedSignature = $payload['signature'] ?? null;

        if (
            !is_string($signedFieldNames) ||
            !is_string($receivedSignature) ||
            $signedFieldNames === '' ||
            $receivedSignature === ''
        ) {
            return false;
        }

        $fields = array_map(
            'trim',
            explode(',', $signedFieldNames)
        );

        if (count($fields) !== count(array_unique($fields))) {
            return false;
        }

        /*
         * These fields must be covered by the callback signature.
         * Otherwise an unsigned status or amount could be manipulated.
         */
        $requiredFields = [
            'status',
            'total_amount',
            'transaction_uuid',
            'product_code',
            'signed_field_names',
        ];

        foreach ($requiredFields as $requiredField) {
            if (!in_array($requiredField, $fields, true)) {
                return false;
            }
        }

        $signedValues = [];

        foreach ($fields as $field) {
            if (
                $field === '' ||
                !array_key_exists($field, $payload) ||
                !is_scalar($payload[$field])
            ) {
                return false;
            }

            // Use the exact value received from eSewa.
            $signedValues[$field] = (string) $payload[$field];
        }

        $expectedSignature = $this->generateSignature($signedValues);

        if (!hash_equals($expectedSignature, $receivedSignature)) {
            return false;
        }

        if (
            !hash_equals(
                (string) $payment->payment_reference,
                (string) ($payload['transaction_uuid'] ?? '')
            )
        ) {
            return false;
        }

        if (
            !hash_equals(
                (string) $productCode,
                (string) ($payload['product_code'] ?? '')
            )
        ) {
            return false;
        }

        $expectedAmount = $this->toMinorUnits(
            $payment->gateway_amount
        );

        $receivedAmount = $this->toMinorUnits(
            $payload['total_amount'] ?? null
        );

        if (
            $expectedAmount === null ||
            $receivedAmount === null ||
            $expectedAmount !== $receivedAmount
        ) {
            return false;
        }

        return true;
    }

    /**
     * Generate an HMAC-SHA256 signature.
     *
     * The order of the fields is significant.
     */
    private function generateSignature(array $fields): string
    {
        $secretKey = config('services.esewa.secret_key');

        if (!$secretKey) {
            throw new RuntimeException(
                'eSewa secret key is not configured.'
            );
        }

        $formattedFields = [];

        foreach ($fields as $key => $value) {
            $formattedFields[] = $key . '=' . $value;
        }

        $message = implode(',', $formattedFields);

        return base64_encode(
            hash_hmac('sha256', $message, $secretKey, true)
        );
    }

    /**
     * Convert a monetary amount into integer minor units (paisa).
     *
     * Accepts eSewa's comma-formatted callback amount, for example
     * "1,000.0", without relying on floating-point comparison.
     */
    private function toMinorUnits(mixed $amount): ?int
    {
        if (!is_string($amount) && !is_numeric($amount)) {
            return null;
        }

        $normalized = str_replace(',', '', trim((string) $amount));

        if (!preg_match('/^\d+(?:\.\d{1,2})?$/', $normalized)) {
            return null;
        }

        [$whole, $fraction] = array_pad(
            explode('.', $normalized, 2),
            2,
            '0'
        );

        $fraction = str_pad($fraction, 2, '0');

        return ((int) $whole * 100) + (int) $fraction;
    }

    /**
     * Check transaction status directly with eSewa.
     *
     * This method does not update the Payment model.
     */
    public function checkTransactionStatus(Payment $payment): array
    {
        $productCode = config('services.esewa.product_code');
        $statusUrl = config('services.esewa.status_url');

        if (!$productCode || !$statusUrl) {
            throw new RuntimeException(
                'eSewa status check configuration is missing.'
            );
        }

        if (
            $payment->gateway_amount === null ||
            !is_numeric($payment->gateway_amount)
        ) {
            throw new RuntimeException(
                'Invalid gateway amount for eSewa status check.'
            );
        }

        $transactionUuid = (string) $payment->payment_reference;

        $totalAmount = number_format(
            (float) $payment->gateway_amount,
            2,
            '.',
            ''
        );

        try {
            $response = Http::timeout(15)
                ->acceptJson()
                ->get($statusUrl, [
                    'product_code' => $productCode,
                    'total_amount' => $totalAmount,
                    'transaction_uuid' => $transactionUuid,
                ]);
        } catch (Throwable $exception) {
            Log::error('eSewa status API request failed.', [
                'payment_id' => $payment->id,
                'error' => $exception->getMessage(),
            ]);

            return $this->unknownStatusResult(
                $payment,
                $totalAmount,
                [
                    'message' => $exception->getMessage(),
                ]
            );
        }

        $data = $response->json();

        if (!$response->successful() || !is_array($data)) {
            Log::warning('eSewa returned an invalid status API response.', [
                'payment_id' => $payment->id,
                'http_status' => $response->status(),
            ]);

            return $this->unknownStatusResult(
                $payment,
                $totalAmount,
                $data ?? $response->body()
            );
        }

        /*
         * Validate the identity and amount returned by eSewa.
         * Do not accept COMPLETE based only on the status field.
         */
        $responseProductCode = $data['product_code'] ?? null;
        $responseUuid = $data['transaction_uuid'] ?? null;
        $responseAmount = $data['total_amount'] ?? null;

        $expectedAmount = $this->toMinorUnits($payment->gateway_amount);
        $verifiedAmount = $this->toMinorUnits($responseAmount);

        if (
            !is_string($responseProductCode) ||
            !hash_equals($productCode, $responseProductCode) ||
            !is_string($responseUuid) ||
            !hash_equals($transactionUuid, $responseUuid) ||
            $expectedAmount === null ||
            $verifiedAmount === null ||
            $expectedAmount !== $verifiedAmount
        ) {
            Log::warning('eSewa status API response validation failed.', [
                'payment_id' => $payment->id,
                'response_product_code' => $responseProductCode,
                'response_transaction_uuid' => $responseUuid,
                'response_total_amount' => $responseAmount,
            ]);

            return $this->unknownStatusResult(
                $payment,
                $totalAmount,
                $data
            );
        }

        return [
            'status' => strtoupper(
                (string) ($data['status'] ?? 'UNKNOWN')
            ),

            'ref_id' => $data['ref_id'] ?? $data['refId'] ?? null,

            'transaction_uuid' => $responseUuid,
            'product_code' => $responseProductCode,

            'expected_amount' => $totalAmount,
            'verified_amount' => (string) $responseAmount,

            'raw_response' => $data,
        ];
    }

    /**
     * Return a non-terminal result when the gateway cannot be verified.
     */
    private function unknownStatusResult(
        Payment $payment,
        string $expectedAmount,
        mixed $rawResponse
    ): array {
        return [
            'status' => 'UNKNOWN',
            'ref_id' => null,
            'transaction_uuid' => $payment->payment_reference,
            'product_code' => config('services.esewa.product_code'),
            'expected_amount' => $expectedAmount,
            'verified_amount' => null,
            'raw_response' => $rawResponse,
        ];
    }
}
