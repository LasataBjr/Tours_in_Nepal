<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;

class Customer extends Model
{
    protected $fillable = [
        'first_name',
        'last_name',
        'email',
        'phone',
        'country',
        'address',
        'notes',
    ];

     /**
     * Fetch all transactions belonging to this customer profile.
     */
    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class);
    }

    /**
     * Fetch all custom trip design leads submitted by this guest.
     */
    public function customTripInquiries(): HasMany
    {
        return $this->hasMany(CustomTripInquiry::class);
    }

    /**
     * Advanced Relation: High-speed bridge traversing through bookings down to payments.
     * Allows: $customer->payments to fetch all payment attempt records instantly.
     */
    public function payments(): HasManyThrough
    {
        return $this->hasManyThrough(
            Payment::class,     // The target destination model
            Booking::class,     // The intermediary bridge model
            'customer_id',      // Foreign key on bookings table pointing to customers
            'booking_id',       // Foreign key on payments table pointing to bookings
            'id',               // Local primary key on customers table
            'id'                // Local primary key on bookings table
        );
    }
}