<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PackageDeparture extends Model
{
    protected $fillable = [
        'package_id',
        'start_date',
        'end_date',
        'max_travellers',
        'status',
    ];

    protected $casts = [
        'start_date' => 'date',
        'end_date' => 'date',
        'max_travellers' => 'integer',
    ];

    public function package(): BelongsTo
    {
        return $this->belongsTo(Package::class, 'package_id');
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class, 'package_departure_id');
    }
}
