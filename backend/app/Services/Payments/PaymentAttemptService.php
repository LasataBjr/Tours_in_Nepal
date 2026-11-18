<?php

namespace App\Services\Payments;

use App\Models\Booking;
use InvalidArgumentException;

class PaymentAttemptService
{
    /**
     * Ensure a booking can create another payment attempt.
     *
     * Must be called inside a database transaction
     * while the booking row is locked.
     */
    public function ensureCanCreateAttempt(Booking $booking): void
    {
        // Only unpaid bookings can receive payment attempts.
        if (!in_array($booking->status, [
            'pending',
            'awaiting_payment',
        ], true)) {
            throw new InvalidArgumentException(
                'This booking is not available for payment.'
            );
        }

        // A completed payment permanently blocks another attempt.
        if ($booking->payments()
            ->where('status', 'completed')
            ->exists()) {
            throw new InvalidArgumentException(
                'This booking has already been paid.'
            );
        }

        // An awaiting-verification payment blocks another attempt.
        if ($booking->payments()
            ->where('status', 'awaiting_verification')
            ->exists()) {
            throw new InvalidArgumentException(
                'A payment is awaiting verification. Please wait for verification before trying again.'
            );
        }

        // Only unexpired pending attempts block another attempt.
        $activePendingAttempt = $booking->payments()
            ->where('status', 'pending')
            ->where(function ($query) {
                $query->whereNull('expires_at')
                    ->orWhere('expires_at', '>', now());
            })
            ->exists();

        if ($activePendingAttempt) {
            throw new InvalidArgumentException(
                'An active payment attempt already exists for this booking.'
            );
        }
    }
}
