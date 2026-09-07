<?php

namespace App\Services\Payments;

use App\Models\Booking;
use App\Models\Payment;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use InvalidArgumentException;

class ManualPaymentService
{
    /**
     * Create a manual payment attempt for a booking.
     *
     * Supported manual methods:
     * - bank_transfer
     * - western_union
     */
    public function createPayment(Booking $booking, string $paymentMethod): Payment {
        $paymentMethod = strtolower(trim($paymentMethod));

        if (!in_array($paymentMethod, ['bank_transfer', 'western_union'], true)) {
            throw new InvalidArgumentException('Invalid manual payment method.');
        }

        if (!in_array($booking->status, ['pending', 'awaiting_payment'], true)) {
            throw new InvalidArgumentException('This booking is not available for payment.');
        }

        // Do not allow payment if the booking has already been paid.
        $hasCompletedPayment = $booking->payments()
            ->where('status', 'completed')
            ->exists();

        if ($hasCompletedPayment) {
            throw new InvalidArgumentException('This booking has already been paid.');
        }

        // Prevent multiple active payment attempts.
        $hasActiveAttempt = $booking->payments()
            ->whereIn('status', ['pending', 'awaiting_verification', ])
            ->exists();

        if ($hasActiveAttempt) {
            throw new InvalidArgumentException('An active payment attempt already exists for this booking.');
        }

        return DB::transaction(function () use ($booking, $paymentMethod) {
            $amount = (float) $booking->total_amount;
            $currency = strtoupper($booking->currency);

            $payment = Payment::create([
                'booking_id' => $booking->id,
                // Manual identifies the payment processor/driver.
                'gateway' => 'manual',
                // Identifies the customer's selected payment method.
                'payment_method' => $paymentMethod,
                'payment_reference' => $this->generatePaymentReference($booking),
                // Original commercial values.
                'amount' => $amount,
                'currency' => $currency,
                // 1:1 ledger snapshot for manual payments.
                'gateway_amount' => $amount,
                'gateway_currency' => $currency,
                'exchange_rate' => 1.000000,
                'base_exchange_rate' => 1.000000,
                'fx_buffer_percent' => 0.00,
                'status' => 'awaiting_verification',
            ]);

            if ($booking->status !== 'awaiting_payment') {
                $booking->update(['status' => 'awaiting_payment',]);
            }

            return $payment;
        });
    }

    /**
     * Generate a unique internal payment reference.
     */
    private function generatePaymentReference(Booking $booking): string
    {
        do {
            $reference = 'PAY-MANUAL-'
                . strtoupper(substr($booking->booking_reference, 0, 12))
                . '-'
                . strtoupper(Str::random(6));
        } while (
            Payment::where('payment_reference', $reference)->exists()
        );

        return $reference;
    }
}