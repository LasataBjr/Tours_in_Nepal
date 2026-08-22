<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Payment extends Model
{
     protected $fillable = [
        'booking_id',
        'gateway',
        'payment_reference',
        'gateway_transaction_id',
        'amount',
        'currency',
        'status',
        'raw_response',
        'paid_at',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'raw_response' => 'array',
        'paid_at' => 'datetime',
    ];

     /**
     * Link tracking ledger directly to its associated parent booking profile.
     */
    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }
}