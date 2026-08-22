<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PackagePricing extends Model
{
    protected $fillable = [
        'package_id',
        'traveller_type',
        'min_travellers',
        'max_travellers',
        'price_per_person',
        'currency',
        'status',
    ];

    protected $casts = [
        'price_per_person' => 'float', // Guarantees a native numeric type in your REST JSON output
        'status' => 'boolean',
    ];

    /**
     * Connect back to the parent tour package product.
    */
    public function package(): BelongsTo
    {
        return $this->belongsTo(Package::class, 'package_id');
    }
}