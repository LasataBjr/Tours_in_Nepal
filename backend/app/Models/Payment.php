<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Payment extends Model
{
     protected $fillable = [
        'booking_id',
        'gateway',
        'payment_method',
        'payment_reference',
        'gateway_transaction_id',
        'amount',
        'currency',
        'gateway_amount', 
        'gateway_currency', 
        'exchange_rate',
        'base_exchange_rate',
        'fx_buffer_percent',
        'status',
        'raw_response',
        'paid_at',
        'expires_at',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'gateway_amount' => 'decimal:2', 
        'exchange_rate' => 'decimal:6',
        'base_exchange_rate' => 'decimal:6',
        'fx_buffer_percent' => 'decimal:2',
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

    // Determine if the payment attempt has expired based on the current time and the expires_at timestamp.
    public function isExpired(): bool
    {
        return $this->expires_at !== null
            && $this->expires_at->isPast()
            && $this->status !== 'completed';
    }

    public function mediaAttachments(): MorphMany
    {
        return $this->morphMany(
            MediaAttachment::class,
            'attachable'
        );
    }

    /**
     * Manual payment information for bank transfer or Western Union.
     */
    public function manualPaymentDetail(): HasOne
    {
        return $this->hasOne(ManualPaymentDetail::class);
    }
}