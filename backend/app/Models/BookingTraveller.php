<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BookingTraveller extends Model
{
    protected $fillable = [
        'booking_id',
        'first_name',
        'last_name',
        'age',
        'traveller_type',
        'gender',
        'nationality',
        'passport_number',
        'visa_required',
    ];

    protected $casts = [
        'age' => 'integer',
        'visa_required' => 'boolean',
    ];

     /**
     * Link passenger back to their master booking invoice ledger.
     */
    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }
}