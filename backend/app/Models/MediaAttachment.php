<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class MediaAttachment extends Model
{
    protected $fillable = [
        'media_id',
        'attachable_type',
        'attachable_id',
        'collection',
        'sort_order',
    ];

    protected $casts = [
        'sort_order' => 'integer',
    ];

    /**
     * Link tracking node back onto its core media file asset data line.
     */
    public function media(): BelongsTo
    {
        return $this->belongsTo(Media::class, 'media_id');
    }

    /**
     * The polymorphic anchor resolver binding files securely onto parent layouts.
     */
    public function attachable(): MorphTo
    {
        return $this->morphTo();
    }
}