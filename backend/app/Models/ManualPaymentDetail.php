<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ManualPaymentDetail extends Model
{
    protected $fillable = [
        'payment_id',
        'transfer_reference',
        'mtcn',
        'sender_full_name',
        'sender_country',
    ];

    /**
     * The payment this manual payment detail belongs to.
     */
    public function payment(): BelongsTo
    {
        return $this->belongsTo(Payment::class);
    }
}