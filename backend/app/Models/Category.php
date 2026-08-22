<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Category extends Model
{
    protected $fillable = [
        'name',
        'slug',
        'description',
        'status',
    ];

    protected $casts = [
        'status' => 'boolean',
    ];

     /**
     * Fetch all travel products mapped under this structural category.
     */
    public function packages(): HasMany
    {
        return $this->hasMany(Package::class, 'category_id');
    }
}
