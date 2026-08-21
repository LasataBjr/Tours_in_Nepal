<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CustomTripInquiry extends Model
{
    protected $fillable = [
        'customer_id',
        'package_id',
        'travel_date',
        'flexible_date',
        'traveller_count',
        'budget',
        'budget_currency',
        'message',
        'status',
        'admin_notes',
    ];

    protected $casts = [
        'travel_date' => 'date',
        'flexible_date' => 'boolean',
        'traveller_count' => 'integer',
        'budget' => 'float',
    ];

    /**
     * Link inquiry lead directly back to its associated guest customer history file.
     */
    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    /**
     * Link back to the parent package if the lead originated from a "Customize this Tour" request.
     */
    public function package(): BelongsTo
    {
        return $this->belongsTo(Package::class);
    }
}
