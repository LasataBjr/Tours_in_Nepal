<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

class Media extends Model
{
    protected $fillable = [
        'file_name',
        'file_path',
        'disk',
        'mime_type',
        'file_size',
        'alt_text',
        'caption',
    ];

    protected $casts = [
        'file_size' => 'integer',
    ];

    /**
     * Accessor: Dynamically append absolute file storage URLs into REST API objects.
     */
    protected $appends = ['url'];

    public function getUrlAttribute(): string
    {
        return Storage::disk($this->disk)->url($this->file_path);
    }

    /**
     * Fetch all polymorphic content placements linked back to this file block.
     */
    public function attachments(): HasMany
    {
        return $this->hasMany(MediaAttachment::class, 'media_id');
    }
}