<?php

namespace App\Services\Payments;

use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use RuntimeException;

class EsewaPaymentService
{
    /**
     * Initialize an eSewa ePay V2 payment.
     * Returns the payload required by the frontend/React form to submit to eSewa.
     */
    public function initiate(Payment $payment, string $successUrl, string $cancelUrl): array 
    {
        if ($payment->isExpired()) {
            throw new RuntimeException('Cannot initiate payment for an expired transaction.');
        }

        $productCode = config('services.esewa.product_code');
        $paymentUrl = config('services.esewa.payment_url');

        if (!$productCode || !$paymentUrl) {
            throw new RuntimeException('eSewa configuration (product_code or payment_url) is missing.');
        }

        if (!$payment->gateway_amount || !$payment->gateway_currency) {
            throw new RuntimeException('Gateway amount and currency are required.');
        }

        if (strtoupper($payment->gateway_currency) !== 'NPR') {
            throw new RuntimeException('eSewa payments must be processed in NPR.');
        }

        $transactionUuid = $payment->payment_reference;
        $totalAmount = number_format((float) $payment->gateway_amount, 2, '.', '');
        $signedFieldNames = 'total_amount,transaction_uuid,product_code';

        $signature = $this->generateSignature($totalAmount, $transactionUuid, $productCode);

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
            // Contextual parameters for client application rendering
            'payment_reference' => $payment->payment_reference,
            'gateway_currency' => $payment->gateway_currency,
            'gateway_amount' => (float) $payment->gateway_amount,
            'original_amount' => (float) $payment->amount,
            'original_currency' => $payment->currency,
            'exchange_rate' => $payment->exchange_rate ? (float) $payment->exchange_rate : null,
        ];
    }

    /**
     * Verify an incoming eSewa callback.
     */
    public function verify(Request $request, Payment $payment): bool 
    {
        // Guard against expired attempts
        if ($payment->isExpired()) {
            Log::warning('eSewa verification attempted on expired payment.', ['payment_id' => $payment->id]);
            return false;
        }

        if (!$request->has('data')) {
            return false;
        }

        // Base64 Decode Payload
        $decodedJson = base64_decode($request->input('data'), true);
        if ($decodedJson === false) {
            Log::warning('eSewa callback Base64 decoding failed.', ['payment_id' => $payment->id]);
            return false;
        }

        $payload = json_decode($decodedJson, true);
        if (!is_array($payload)) {
            Log::warning('eSewa callback JSON decoding failed.', ['payment_id' => $payment->id]);
            return false;
        }

        // Save raw response into Payment model array cast column
        $payment->raw_response = $payload;

        $status = $payload['status'] ?? null;
        $transactionUuid = $payload['transaction_uuid'] ?? null;
        $transactionCode = $payload['transaction_code'] ?? null;
        $totalAmount = $payload['total_amount'] ?? null;
        $signature = $payload['signature'] ?? null;

        if (!$status || !$transactionUuid || !$transactionCode || $totalAmount === null || !$signature) {
            Log::warning('eSewa callback missing required fields.', ['payment_id' => $payment->id]);
            return false;
        }

        // Match Payment Reference
        if (!hash_equals((string) $payment->payment_reference, (string) $transactionUuid)) {
            Log::warning('eSewa transaction UUID mismatch.', [
                'payment_id' => $payment->id,
                'expected' => $payment->payment_reference,
                'received' => $transactionUuid,
            ]);
            return false;
        }

        // Validate Gateway Amount
        $expectedAmount = number_format((float) $payment->gateway_amount, 2, '.', '');
        $receivedAmount = number_format((float) $totalAmount, 2, '.', '');

        if (!hash_equals($expectedAmount, $receivedAmount)) {
            Log::warning('eSewa amount mismatch.', [
                'payment_id' => $payment->id,
                'expected' => $expectedAmount,
                'received' => $receivedAmount,
            ]);
            return false;
        }

        // Verify Cryptographic Signature
        if (!$this->verifyCallbackSignature($payload)) {
            Log::warning('eSewa callback signature verification failed.', ['payment_id' => $payment->id]);
            return false;
        }

        // Query eSewa Status Enquiry API directly
        $gatewayStatus = $this->checkTransactionStatus($payment, $transactionUuid);

        if (strtoupper($gatewayStatus['status'] ?? '') !== 'COMPLETE') {
            Log::warning('eSewa transaction status check failed or incomplete.', [
                'payment_id' => $payment->id,
                'api_status' => $gatewayStatus['status'] ?? null,
            ]);
            return false;
        }

        // 7. Update Model Attributes
        $referenceId = $gatewayStatus['refId'] ?? $transactionCode;
        
        $payment->fill([
            'gateway_transaction_id' => $referenceId,
            'status'                 => 'completed',
            'paid_at'                => now(),
            'raw_response'           => array_merge($payload, ['status_api' => $gatewayStatus]),
        ]);

        return $payment->save();
    }

    /**
     * Generate the eSewa HMAC-SHA256 signature string.
     */
    private function generateSignature(string $totalAmount, string $transactionUuid, string $productCode): string 
    {
        $secretKey = config('services.esewa.secret_key');
        if (!$secretKey) {
            throw new RuntimeException('eSewa secret key is not configured.');
        }

        $message = "total_amount={$totalAmount},transaction_uuid={$transactionUuid},product_code={$productCode}";

        return base64_encode(hash_hmac('sha256', $message, $secretKey, true));
    }

    /**
     * Verify the HMAC-SHA256 callback signature returned by eSewa.
     */
    private function verifyCallbackSignature(array $payload): bool 
    {
        $signedFieldNames = $payload['signed_field_names'] ?? null;
        $receivedSignature = $payload['signature'] ?? null;
        $secretKey = config('services.esewa.secret_key');

        if (!$signedFieldNames || !$receivedSignature || !$secretKey) {
            return false;
        }

        $fields = array_map('trim', explode(',', $signedFieldNames));
        $values = [];

        foreach ($fields as $field) {
            if (!array_key_exists($field, $payload)) {
                return false;
            }
            $values[] = $field . '=' . $payload[$field];
        }

        $message = implode(',', $values);
        $expectedSignature = base64_encode(hash_hmac('sha256', $message, $secretKey, true));

        return hash_equals($expectedSignature, $receivedSignature);
    }

    /**
     * Call eSewa's Server-to-Server Status API to double-check transaction state.
     */
    public function checkTransactionStatus(Payment $payment, ?string $transactionUuid = null): array 
    {
        $transactionUuid ??= $payment->payment_reference;
        $productCode = config('services.esewa.product_code');
        $statusUrl = config('services.esewa.status_url');
        $totalAmount = number_format((float) $payment->gateway_amount, 2, '.', '');

        if (!$productCode || !$statusUrl) {
            throw new RuntimeException('eSewa status check configuration is missing.');
        }

        try {
            $response = Http::timeout(15)
                ->acceptJson()
                ->get($statusUrl, [
                    'product_code'     => $productCode,
                    'total_amount'     => $totalAmount,
                    'transaction_uuid' => $transactionUuid,
                ]);
        } catch (\Throwable $exception) {
            Log::error('eSewa status API request failed.', [
                'payment_id' => $payment->id,
                'error'      => $exception->getMessage(),
            ]);
            throw $exception;
        }

        $data = $response->json();

        if (!$response->successful() || !is_array($data)) {
            return [
                'status'       => 'UNKNOWN',
                'raw_response' => $data ?? $response->body(),
            ];
        }

        return [
            'status'           => strtoupper($data['status'] ?? 'UNKNOWN'),
            'refId'            => $data['refId'] ?? $data['ref_id'] ?? null,
            'transaction_uuid' => $data['transaction_uuid'] ?? $transactionUuid,
            'total_amount'     => $data['total_amount'] ?? $totalAmount,
            'raw_response'     => $data,
        ];
    }
}