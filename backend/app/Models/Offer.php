<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Offer extends Model
{
    protected $fillable = [
        'name',
        'code',
        'discount_type',
        'discount_value',
        'start_date',
        'end_date',
        'status',
    ];

    protected $casts = [
        'discount_value' => 'float',
        'start_date' => 'datetime',
        'end_date' => 'datetime',
        'status' => 'boolean',
    ];

     /**
     * Fetch all travel package products linked to this promotion campaign.
     */
    public function packages(): BelongsToMany
    {
        return $this->belongsToMany(Package::class, 'package_offer')->withTimestamps();
    }
}
