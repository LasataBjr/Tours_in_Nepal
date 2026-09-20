<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use Illuminate\Database\Eloquent\Casts\Attribute;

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

    /**
     * Interact with the value attribute, automatically encoding/decoding 
     * when the associated field definition type is 'json'.
     */
    protected function value(): Attribute
    {
        return Attribute::make(
            get: function ($value) {
                // If definition is loaded and type is json, decode it back to an array
                if ($this->relationLoaded('definition') && optional($this->definition)->field_type === 'json') {
                    return json_decode($value, true);
                }
                
                // Fallback check if relation isn't eager-loaded yet but definition exists
                if ($this->definition && $this->definition->field_type === 'json') {
                    return json_decode($value, true);
                }

                return $value;
            },
            set: function ($value) {
                // Check if we are saving an array/object into a json field or if value should be encoded
                if (is_array($value)) {
                    return json_encode($value);
                }

                return $value;
            }
        );
    }
}