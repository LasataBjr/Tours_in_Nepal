<?php

namespace App\Services\Payments;

use App\Models\Booking;
use App\Models\Payment;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class ManualPaymentVerificationService
{
    /**
     * Approve a manual payment transaction.
     * Transitions: Payment (awaiting_verification -> completed), Booking (* -> confirmed)
     */
    public function approve(Payment $payment, int $verifiedBy): Payment
    {
        return DB::transaction(function () use ($payment, $verifiedBy) {
            $lockedPayment = Payment::where('id', $payment->id)
                            ->lockForUpdate() // Lock the payment record to prevent concurrent modifications
                            ->first();

            if (!$lockedPayment) {
                throw new InvalidArgumentException('Payment record not found.');
            }

            $this->validateManualPayment($lockedPayment);

            if ($lockedPayment->status !== 'awaiting_verification') {
                throw new InvalidArgumentException('Only payments awaiting verification can be approved.');
            }

            $booking = Booking::where('id', $lockedPayment->booking_id)
                ->lockForUpdate()
                ->first();

            if (!$booking) {
                throw new InvalidArgumentException('Booking associated with this payment was not found.');
            }

            if (!in_array($booking->status, ['pending', 'awaiting_payment'], true)) {
                throw new InvalidArgumentException('This booking is not available for manual payment approval.');
            }

            $lockedPayment->update([
                'status'  => 'completed',
                'paid_at' => now(),
                'verified_by' => $verifiedBy,
                'verified_at' => now(),
                'rejection_reason' => null,
            ]);

            $booking->update([
                'status' => 'confirmed',
            ]);

            return $lockedPayment->fresh();
        });
    }

    /**
     * Reject a manual payment transaction.
     * Transitions: Payment (awaiting_verification -> failed), Booking (* -> awaiting_payment)
     */
    public function reject(Payment $payment, int $verifiedBy, ?string $reason = null): Payment // ?string $reason = null ---> parameter added to allow optional rejection reason
    {
        return DB::transaction(function () use ($payment, $verifiedBy, $reason) {
            $lockedPayment = Payment::where('id', $payment->id)
                ->lockForUpdate()
                ->first();

            if (!$lockedPayment) {
                throw new InvalidArgumentException('Payment record not found.');
            }

            $this->validateManualPayment($lockedPayment);

            if ($lockedPayment->status !== 'awaiting_verification') {
                throw new InvalidArgumentException('Only payments awaiting verification can be rejected.');
            }

            $booking = Booking::where('id', $lockedPayment->booking_id)
                ->lockForUpdate()
                ->first();

            if (!$booking) {
                throw new InvalidArgumentException('Booking associated with this payment was not found.');
            }

            $lockedPayment->update([
                'status' => 'failed',
                'verified_by' => $verifiedBy,
                'verified_at' => now(),
                'rejection_reason' => $reason,

            ]);

            if ($booking->status !== 'awaiting_payment') {
                $booking->update([
                    'status' => 'awaiting_payment',
                ]);
            }

            return $lockedPayment->fresh();
        });
    }

    /**
     * Ensure this service is only used for manual payments.
     */
    private function validateManualPayment(Payment $payment): void
    {
        if ($payment->gateway !== 'manual') {
            throw new InvalidArgumentException('This payment gateway is not manual.');
        }

        if (!in_array($payment->payment_method, ['bank_transfer', 'western_union'], true)) {
            throw new InvalidArgumentException('Unsupported manual payment method.');
        }
    }
}