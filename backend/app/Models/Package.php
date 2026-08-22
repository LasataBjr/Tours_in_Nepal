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
        return $this->belongsTo(Category::class, 'category_id');
    }

    public function destinations(): BelongsToMany
    {
        return $this->belongsToMany(Destination::class, 'package_destination')
            ->withPivot('sort_order')
            ->withTimestamps()
            ->orderBy('package_destination.sort_order', 'asc');
    }

    public function itineraries(): HasMany
    {
        return $this->hasMany(Itinerary::class, 'package_id')
            ->orderBy('day_number', 'asc');
    }

    public function pricings(): HasMany
    {
        return $this->hasMany(PackagePricing::class, 'package_id');
    }

    /**
     * Accessor: Dynamically exposes "From $XX" values to your React catalog cards.
     */
    public function getStartingPriceAttribute(): ?float
    {
        // Check if the relation has been preloaded via our controller's with() method.
        // If it is loaded, look at the memory collection directly to prevent secondary database trips.
        if ($this->relationLoaded('pricings')) {
            $minPrice = $this->pricings
                ->where('traveller_type', 'adult')
                ->where('status', true) // Matches your custom pricing active row parameter toggle
                ->min('price_per_person');
        } else {
            // Fallback query loop safely checking the relationship only if called individually
            $minPrice = $this->pricings()
                ->where('traveller_type', 'adult')
                ->where('status', true)
                ->min('price_per_person');
        }

        return $minPrice ? (float) $minPrice : null;
    }

    public function departures(): HasMany
    {
        return $this->hasMany(PackageDeparture::class, 'package_id')
            ->orderBy('start_date', 'asc');
    }

    public function offers(): BelongsToMany
    {
        return $this->belongsToMany(Offer::class, 'package_offer')->withTimestamps();
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class, 'bookings.package_id');
    }

    public function customTripInquiries(): HasMany
    {
        return $this->hasMany(CustomTripInquiry::class, 'custom_trip_inquiries.package_id');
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