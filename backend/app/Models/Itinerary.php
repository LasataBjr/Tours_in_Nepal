<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Itinerary extends Model
{
    protected $fillable = [
        'package_id',
        'day_number',
        'title',
        'description',
        'accommodation',
        'breakfast_included',
        'lunch_included',
        'dinner_included',
    ];

    protected $casts = [
        'day_number' => 'integer',
        'breakfast_included' => 'boolean',
        'lunch_included' => 'boolean',
        'dinner_included' => 'boolean',
    ];

    public function package(): BelongsTo
    {
        return $this->belongsTo(Package::class, 'package_id');
    }
}