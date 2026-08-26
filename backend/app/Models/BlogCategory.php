<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class BlogCategory extends Model
{
    protected $fillable = [
        'name',
        'slug',
        'description',
        'is_active',
        'sort_order',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'sort_order' => 'integer',
    ];

    /**
     * Relationship: A blog category bridges to many blog posts via many-to-many pivot tables.
     */
    public function posts(): BelongsToMany
    {
        return $this->belongsToMany(
            BlogPost::class, 'blog_category_post',  'blog_category_id', 'blog_post_id'
        )->withTimestamps();
    }
}