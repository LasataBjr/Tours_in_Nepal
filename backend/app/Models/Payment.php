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
        'gateway_amount', 
        'gateway_currency', 
        'exchange_rate',
        'status',
        'raw_response',
        'paid_at',
        'expires_at',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'gateway_amount' => 'decimal:2', 
        'exchange_rate' => 'decimal:6',
        'raw_response' => 'array',
        'paid_at' => 'datetime',
        'expires_at' => 'datetime',
    ];

     /**
     * Link tracking ledger directly to its associated parent booking profile.
     */
    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }
}