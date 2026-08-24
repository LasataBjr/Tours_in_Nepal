<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Booking extends Model
{
    protected $fillable = [
        'customer_id',
        'package_id',
        'package_departure_id',
        'custom_start_date',
        'booking_reference',
        'status',
        'traveller_count',
        'subtotal',
        'discount_amount',
        'total_amount',
        'currency',
        'special_requests',
    ];

    protected $casts = [
        'custom_start_date' => 'date',
        'subtotal' => 'decimal:2',
        'discount_amount' => 'decimal:2',
        'total_amount' => 'decimal:2',
        'traveller_count' => 'integer',
    ];

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function package(): BelongsTo
    {
        return $this->belongsTo(Package::class);
    }

    public function departure(): BelongsTo
    {
        return $this->belongsTo(
            PackageDeparture::class,
            'package_departure_id'
        );
    }

    public function travellers(): HasMany
    {
        return $this->hasMany(BookingTraveller::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }
}