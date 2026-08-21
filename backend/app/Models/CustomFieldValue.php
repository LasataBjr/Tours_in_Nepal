<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class CustomFieldValue extends Model
{
    protected $fillable = [
        'custom_field_definition_id',
        'customizable_type',
        'customizable_id',
        'value',
    ];

    /**
     * Link tracking layer directly back to its conceptual layout sheet blueprint config.
     */
    public function definition(): BelongsTo
    {
        return $this->belongsTo(CustomFieldDefinition::class, 'custom_field_definition_id');
    }

    /**
     * The polymorphic anchor resolver connecting variables back onto packages or destinations.
     */
    public function customizable(): MorphTo
    {
        return $this->morphTo();
    }
}