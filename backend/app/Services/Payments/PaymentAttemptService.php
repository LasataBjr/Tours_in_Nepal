<?php

namespace App\Services\Payments;

use App\Models\Booking;
use InvalidArgumentException;

    /**
     * This service does not create payments. Its only responsibility is:
    * Can this booking create another payment attempt right now? That's a good separation of responsibility.
     */

class PaymentAttemptService
{
    // Ensure that a booking is allowed to create a new payment attempt.
    public function ensureCanCreateAttempt(Booking $booking): void
    {
        if (!in_array($booking->status, ['pending', 'awaiting_payment',], true)) {
            throw new InvalidArgumentException('This booking is not available for payment.' );
        }

        if ($booking->payments()
            ->where('status', 'completed')
            ->exists()) {

            throw new InvalidArgumentException('This booking has already been paid.');
        }

        if ($booking->payments()
            ->whereIn('status', ['pending', 'awaiting_verification',])
            ->exists()) {

            throw new InvalidArgumentException('An active payment attempt already exists for this booking.');
        }
    }
}