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
            // 1. Lock booking first to align lock acquisition order across payment services
            $booking = Booking::where('id', $payment->booking_id)
                ->lockForUpdate()
                ->first();

            if (!$booking) {
                throw new InvalidArgumentException('Booking associated with this payment was not found.');
            }

            if (!in_array($booking->status, ['pending', 'awaiting_payment'], true)) {
                throw new InvalidArgumentException('This booking is not available for manual payment approval.');
            }

            // 2. Lock target payment record
            $lockedPayment = Payment::where('id', $payment->id)
                ->lockForUpdate()
                ->first();

            if (!$lockedPayment) {
                throw new InvalidArgumentException('Payment record not found.');
            }

            $this->validateManualPayment($lockedPayment);

            if ($lockedPayment->status !== 'awaiting_verification') {
                throw new InvalidArgumentException('Only payments awaiting verification can be approved.');
            }

            if (!$lockedPayment->manualPaymentDetail()->exists()) {
                throw new InvalidArgumentException(
                    'Payment proof has not been submitted for this payment.'
                );
            }

            // 3. Defense-in-depth: Ensure booking doesn't already have another completed payment
            $alreadyPaid = Payment::where('booking_id', $booking->id)
                ->where('id', '!=', $lockedPayment->id)
                ->where('status', 'completed')
                ->exists();

            if ($alreadyPaid) {
                throw new InvalidArgumentException('This booking already has a completed payment.');
            }

            // 4. State updates with unified timestamp
            $now = now();

            $lockedPayment->update([
                'status'           => 'completed',
                'paid_at'          => $now,
                'verified_by'      => $verifiedBy,
                'verified_at'      => $now,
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
    public function reject(Payment $payment, int $verifiedBy, ?string $reason = null): Payment
    {
        return DB::transaction(function () use ($payment, $verifiedBy, $reason) {
            // 1. Lock booking first to maintain consistent lock ordering
            $booking = Booking::where('id', $payment->booking_id)
                ->lockForUpdate()
                ->first();

            if (!$booking) {
                throw new InvalidArgumentException('Booking associated with this payment was not found.');
            }

            // Defensive Rule: Don't allow rejection of payment if booking is already confirmed/cancelled
            if (!in_array($booking->status, ['pending', 'awaiting_payment'], true)) {
                throw new InvalidArgumentException('This booking status does not allow payment rejection.');
            }

            // 2. Lock target payment record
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

            // 3. State updates
            $lockedPayment->update([
                'status'           => 'failed',
                'verified_by'      => $verifiedBy,
                'verified_at'      => now(),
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