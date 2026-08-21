<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class Package extends Model
{
    protected $fillable = [
        'category_id',
        'title',
        'slug',
        'short_description',
        'description',
        'duration_days',
        'duration_nights',
        'difficulty',
        'group_type',
        'featured',
        'status',
    ];

    protected $casts = [
        'featured' => 'boolean',
    ];

    protected $appends = ['starting_price']; // Automatically maps to 'starting_price' in your JSON payloads

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function destinations(): BelongsToMany
    {
        return $this->belongsToMany(Destination::class)
            ->withPivot('sort_order')
            ->orderBy('sort_order');
    }

    public function itineraries(): HasMany
    {
        return $this->hasMany(Itinerary::class)
            ->orderBy('day_number');
    }

    public function pricings(): HasMany
    {
        return $this->hasMany(PackagePricing::class);
    }

    //Accessor: This lets React easily render: "From $80" on the thumbnail card. status = true to avoid a disabled pricing row becoming the starting price
    public function getStartingPriceAttribute() {
        return $this->pricings()
                    ->where('traveller_type', 'adult')
                    ->where('status', true)
                    ->min('price_per_person');
    }

    public function departures(): HasMany
    {
        return $this->hasMany(PackageDeparture::class)
            ->orderBy('start_date');
    }

    public function offers(): BelongsToMany
    {
        return $this->belongsToMany(Offer::class);
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class);
    }

    public function customTripInquiries(): HasMany
    {
        return $this->hasMany(CustomTripInquiry::class);
    }

    public function customFieldValues(): MorphMany
    {
        return $this->morphMany(
            CustomFieldValue::class,
            'customizable'
        );
    }

    public function mediaAttachments(): MorphMany
    {
        return $this->morphMany(
            MediaAttachment::class,
            'attachable'
        );
    }
}