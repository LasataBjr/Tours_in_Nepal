<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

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
}