<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class BlogPost extends Model
{
    protected $fillable = [
        'title',
        'slug',
        'excerpt',
        'content',
        'status',
        'published_at',
        'author_id',
        'meta_title',
        'meta_description',
        'featured_media_id',
    ];

    protected $casts = [
        'published_at' => 'datetime',
    ];

    /**
     * Link up author identification maps directly back onto the users table rows.
     */
    public function author(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'author_id'
        );
    }

    /**
     * Featured image.
     */
    public function featuredMedia(): BelongsTo
    {
        return $this->belongsTo(
            Media::class,
            'featured_media_id'
        );
    }

    /**
     * Blog categories.
     */
    public function categories(): BelongsToMany
    {
        return $this->belongsToMany(
            BlogCategory::class,
            'blog_category_post', 'blog_post_id', 'blog_category_id'
        )->withTimestamps();
    }

    /**
     * Additional media attachments such as gallery images.
     */
    public function mediaAttachments(): MorphMany
    {
        return $this->morphMany(
            MediaAttachment::class,
            'attachable'
        );
    }

    /**
     * Custom field values.
     */
    public function customFieldValues(): MorphMany
    {
        return $this->morphMany(
            CustomFieldValue::class,
            'customizable'
        );
    }
}