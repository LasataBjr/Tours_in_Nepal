<?php

namespace App\Services\Payments;

use App\Models\Booking;
use App\Models\Payment;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use InvalidArgumentException;

class ManualPaymentService
{
    /* Create a manual payment attempt for a booking.
     * Supported manual methods: - bank_transfer, - western_union */
    public function createPayment(Booking $booking, string $paymentMethod): Payment {
        $paymentMethod = strtolower(trim($paymentMethod));

        if (!in_array($paymentMethod, ['bank_transfer', 'western_union'], true)) {
            throw new InvalidArgumentException('Invalid manual payment method.');
        }

        return DB::transaction(function () use ($booking, $paymentMethod) {
            // Lock the booking row to eliminate concurrency race conditions.
            $lockedBooking = Booking::where('id', $booking->id)
                ->lockForUpdate()
                ->firstOrFail();

            // Verify booking status
            if (!in_array($lockedBooking->status, ['pending', 'awaiting_payment'], true)) {
                throw new InvalidArgumentException('This booking is not available for payment.');
            }

            // Prevent payment if already completed
            $hasCompletedPayment = $lockedBooking->payments()
                ->where('status', 'completed')
                ->exists();

            if ($hasCompletedPayment) {
                throw new InvalidArgumentException('This booking has already been paid.');
            }

            // Prevent multiple active payment attempts
            $hasActiveAttempt = $lockedBooking->payments()
                ->whereIn('status', ['pending', 'awaiting_verification'])
                ->exists();

            if ($hasActiveAttempt) {
                throw new InvalidArgumentException('An active payment attempt already exists for this booking.');
            }

            // Create ledger record
            $amount = (float) $lockedBooking->total_amount;
            $currency = strtoupper($lockedBooking->currency);

            $payment = Payment::create([
                'booking_id'        => $lockedBooking->id,
                'gateway'           => 'manual',
                'payment_method'    => $paymentMethod,
                'payment_reference' => $this->generatePaymentReference($lockedBooking),
                'amount'            => $amount,
                'currency'          => $currency,
                'gateway_amount'    => $amount,
                'gateway_currency'  => $currency,
                'exchange_rate'     => 1.000000,
                'base_exchange_rate' => 1.000000,
                'fx_buffer_percent' => 0.00,
                'status'            => 'pending',
            ]);

            // Update booking state if necessary
            if ($lockedBooking->status !== 'awaiting_payment') {
                $lockedBooking->update(['status' => 'awaiting_payment']);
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