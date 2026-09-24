<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class Destination extends Model
{
    protected $fillable = [
        'name',
        'slug',
        'short_description',
        'description',
        'country',
        'status',
        'is_popular', //Flagged for Homepage
    ];

    protected $casts = [
        'status' => 'boolean',
        'is_popular' => 'boolean',
    ];

     /**
     * Connect back to all travel packages associated with this destination.
     */
    public function packages(): BelongsToMany
    {
        return $this->belongsToMany(Package::class, 'package_destination')
            ->withPivot('sort_order')
            ->withTimestamps();
    }

    /**
     * Fetch all advanced custom content blocks mapped onto this regional profile.
     */
    public function customFieldValues(): MorphMany
    {
        return $this->morphMany(CustomFieldValue::class, 'customizable');
    }

    /**
     * Fetch all associated asset attachments (covers, sliders, brochures).
     */
    public function mediaAttachments(): MorphMany
    {
       return $this->morphMany(MediaAttachment::class, 'attachable');
    }
}
