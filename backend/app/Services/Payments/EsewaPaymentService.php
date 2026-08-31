<?php

namespace App\Services\Payments;

use App\Models\Payment;
use Illuminate\Http\Client\Response;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use RuntimeException;

class EsewaPaymentService
{
    /*Initialize an eSewa ePay V2 payment.
     * Returns the data required by React to submit the customer to eSewa's hosted payment form. */
    public function initiate(Payment $payment, string $successUrl, string $cancelUrl): array {
        $productCode = config('services.esewa.product_code');
        $payment_url = config('services.esewa.payment_url');

        if (!$productCode) {
            throw new RuntimeException('eSewa product code is not configured.');
        }

        if (!$payment_url) {
            throw new RuntimeException('eSewa payment URL is not configured.');
        }

        if (!$payment->gateway_amount || !$payment->gateway_currency) {
            throw new RuntimeException('Gateway amount and gateway currency must be configured before initiating eSewa payment.');
        }

        if (strtoupper($payment->gateway_currency) !== 'NPR') {
            throw new RuntimeException('eSewa payments must be submitted in NPR.');
        }

        /*eSewa requires the transaction UUID to contain alphanumeric characters and hyphens.   
         * We use our internal payment reference because it is already unique and meaningful.*/
        $transactionUuid = $payment->payment_reference;
        /*eSewa V2 requires these fields to be signed in this exact order.*/
        $signedFieldNames = 'total_amount, transaction_uuid, product_code';
        $totalAmount = number_format((float) $payment->gateway_amount, 2, '.', '');

        $signature = $this->generateSignature($totalAmount, $transactionUuid, $productCode);

        /* These values are posted to eSewa's hosted checkout form.*/
        return [
            'payment_url' => $payment_url,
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
            /* Useful for our React application and debugging.
             * These are NOT submitted as eSewa form fields.*/
            'gateway_currency' => $payment->gateway_currency,
            'original_amount' => (float) $payment->amount,
            'original_currency' => $payment->currency,
            'gateway_amount' => (float) $payment->gateway_amount,
            'exchange_rate' => $payment->exchange_rate ? (float) $payment->exchange_rate : null,
        ];
    }

    /* Verify an eSewa callback.
     * IMPORTANT:
     * The callback itself is not treated as sufficient proof of payment.
     * We:
     * 1. Validate the callback signature.
     * 2. Validate transaction UUID.
     * 3. Validate amount.
     * 4. Query eSewa's transaction status API.
     * 5. Accept the payment only if eSewa confirms COMPLETE. */
    public function verify(Request $request, Payment $payment): bool {

        if (!$request->has('data')) {
            return false;
        }
        $encodedData = $request->input('data');

        /*Decode the Base64 response supplied by eSewa.*/
        $decodedJson = base64_decode($encodedData, true);

        if ($decodedJson === false) {
            Log::warning(
                'eSewa callback Base64 decoding failed.',
                [
                    'payment_id' => $payment->id,
                ]
            );
            return false;
        }

        $payload = json_decode($decodedJson, true);

        if (!is_array($payload)) {
            Log::warning('eSewa callback JSON decoding failed.', [
                    'payment_id' => $payment->id,
                ]
            );
            return false;
        }

        /*Extract the values returned by eSewa.*/
        $status = $payload['status'] ?? null;
        $transactionUuid = $payload['transaction_uuid'] ?? null;
        $transactionCode = $payload['transaction_code'] ?? null;
        $totalAmount = $payload['total_amount'] ?? null;
        $signature = $payload['signature'] ?? null;

        /* A callback without these fields cannot be trusted.*/
        if (!$status || !$transactionUuid || !$transactionCode || $totalAmount === null || !$signature) {
            Log::warning('eSewa callback missing required fields.', [
                    'payment_id' => $payment->id,
                ]
            );
            return false;
        }

        /* The transaction UUID returned by eSewa must match our internal payment attempt.*/
        if (!hash_equals((string) $payment->payment_reference, (string) $transactionUuid)) {
            Log::warning( 'eSewa transaction UUID mismatch.', [
                    'payment_id' => $payment->id,
                    'expected' => $payment->payment_reference,
                    'received' => $transactionUuid,
                ]
            );
            return false;
        }

        /* Compare the eSewa amount against gateway_amount, NOT the original booking amount.
         * This prevents an attacker from attempting to reuse a valid callback for a different amount.*/
        $expectedGatewayAmount = number_format((float) $payment->gateway_amount, 2, '.', '');
        $receivedGatewayAmount = number_format((float) $totalAmount, 2, '.', '');

        if ($receivedGatewayAmount !== $expectedGatewayAmount) {
            Log::warning(
                'eSewa gateway amount mismatch.',
                [
                    'payment_id' => $payment->id,
                    'expected_gateway_amount' => $expectedGatewayAmount,
                    'received_gateway_amount' => $receivedGatewayAmount,
                    'gateway_currency' => $payment->gateway_currency,
                    'original_amount' => $payment->amount,
                    'original_currency' => $payment->currency,
                ]
            );

            return false;
        }

        /* Verify eSewa's response signature.*/
        if (!$this->verifyCallbackSignature($payload)) {
            Log::warning('eSewa callback signature verification failed.', [
                    'payment_id' => $payment->id,
                ]
            );
            return false;
        }

        /*Do NOT rely solely on the callback status.
         * eSewa's documentation specifically provides a transaction status API for verification.*/
        $gatewayStatus = $this->checkTransactionStatus($payment, $transactionUuid);

        /* Only COMPLETE is considered a successful payment.*/
        if (strtoupper($gatewayStatus['status'] ?? '') !== 'COMPLETE') {
            Log::warning(
                'eSewa transaction was not completed.',
                [
                    'payment_id' => $payment->id,
                    'status' => $gatewayStatus['status'] ?? null,
                ]
            );
            return false;
        }

        /*If eSewa's status API provides a reference ID, make sure we have a usable transaction reference.*/
        $referenceId = $gatewayStatus['refId'] ?? $gatewayStatus['ref_id'] ?? $transactionCode;

        /* Store the verified gateway transaction identifier on our Payment record.
         * The controller will subsequently mark the payment as completed.*/
        $payment->setAttribute('gateway_transaction_id', $referenceId);
        return true;
    }


    /*Generate the eSewa HMAC-SHA256 signature.
      eSewa V2 requires:
     * total_amount, transaction_uuid, product_code in this exact order.*/
    private function generateSignature(string $totalAmount, string $transactionUuid, string $productCode): string {
        $message =
            "total_amount={$totalAmount}," .
            "transaction_uuid={$transactionUuid}," .
            "product_code={$productCode}";
        $secretKey = config('services.esewa.secret_key');
        if (!$secretKey) {
            throw new RuntimeException(
                'eSewa secret key is not configured.'
            );
        }
        return base64_encode(
            hash_hmac(
                'sha256',
                $message,
                $secretKey,
                true
            )
        );
    }

    /*Verify the signature returned by eSewa.*/
    private function verifyCallbackSignature(array $payload): bool {
        $signedFieldNames = $payload['signed_field_names'] ?? null;
        $receivedSignature = $payload['signature'] ?? null;

        if (!$signedFieldNames || !$receivedSignature) {
            return false;
        }

        /* eSewa returns the fields that were used to generate its response signature.*/
        $fields = array_map('trim', explode(',', $signedFieldNames));
        $values = [];
        foreach ($fields as $field) {
            if (!array_key_exists($field, $payload)) {
                return false;
            }
            $values[] =
                $field . '=' . $payload[$field];
        }
        $message = implode(',', $values);
        $secretKey = config('services.esewa.secret_key');

        if (!$secretKey) {
            return false;
        }

        $expectedSignature = base64_encode(hash_hmac('sha256', $message, $secretKey, true));
        return hash_equals($expectedSignature, $receivedSignature);
    }


    /*Ask eSewa for the authoritative transaction status.
     * This is especially important when the browser callback is missing, delayed, or ambiguous. */
    public function checkTransactionStatus(Payment $payment, ?string $transactionUuid = null): array {

        $transactionUuid ??= $payment->payment_reference;
        $productCode = config('services.esewa.product_code');
        $statusUrl = config('services.esewa.status_url');
        $totalAmount = number_format((float)  $payment->gateway_amount, 2, '.', '');

        if (!$productCode || !$statusUrl) {
            throw new RuntimeException(
                'eSewa status-check configuration is incomplete.'
            );
        }

        try {
            $response = Http::timeout(15)
                ->acceptJson()
                ->get(
                    $statusUrl,
                    [
                        'product_code' => $productCode,
                        'total_amount' => $totalAmount,
                        'transaction_uuid' => $transactionUuid,
                    ]
                );
        } catch (\Throwable $exception) {
            Log::error(
                'eSewa status API connection failed.',
                [
                    'payment_id' => $payment->id,
                    'error' => $exception->getMessage(),
                ]
            );
            throw $exception;
        }

        if (!$response->successful()) {
            Log::error('eSewa status API returned HTTP failure.', [
                    'payment_id' => $payment->id,
                    'http_status' =>
                        $response->status(),
                    'response' =>
                        $response->body(),
                ]
            );

            return [
                'status' => 'UNKNOWN',
                'raw_response' =>
                    $response->json()
                    ?? $response->body(),
            ];
        }

        $data = $response->json();

        if (!is_array($data)) {
            return [
                'status' => 'UNKNOWN',
                'raw_response' => $response->body(),
            ];
        }

        return [
            'status' => strtoupper($data['status'] ?? 'UNKNOWN'),
            'refId' => $data['refId'] ?? $data['ref_id'] ?? null,
            'transaction_uuid' => $data['transaction_uuid'] ?? $transactionUuid,
            'total_amount' => $data['total_amount'] ?? $totalAmount,
            'raw_response' => $data,
        ];
    }
}