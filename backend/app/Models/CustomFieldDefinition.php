<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CustomFieldDefinition extends Model
{
    protected $fillable = [
        'name',
        'key',
        'entity_type',
        'field_type',
        'description',
        'options',
        'is_required',
        'is_active',
        'sort_order',
    ];

    protected $casts = [
        'options' => 'array',
        'is_required' => 'boolean',
        'is_active' => 'boolean',
        'sort_order' => 'integer',
    ];

    /**
     * Fetch all written variable metrics tied back to this template element block.
     */
    public function values(): HasMany
    {
        return $this->hasMany(CustomFieldValue::class, 'custom_field_definition_id');
    }
}