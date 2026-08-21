<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('custom_field_values', function (Blueprint $table) {
            $table->id();
            $table->foreignId('custom_field_definition_id')
                ->constrained()
                ->cascadeOnDelete();
            // Native polymorphic target tracking structures
            $table->string('customizable_type');
            $table->unsignedBigInteger('customizable_id');
            $table->text('value')->nullable();
            $table->timestamps();
            // Accelerates polymorphic data lookups during model boots
            $table->index([
                'customizable_type',
                'customizable_id',
            ]);

            // Database engine level protection against duplicated record injections
            $table->unique([
                'custom_field_definition_id',
                'customizable_type',
                'customizable_id',
            ],
                'cf_values_definition_target_unique' 
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('custom_field_values');
    }
};