<!-- The master blueprint ledger for Advanced Custom Fields (ACF) engine framework -->

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('custom_field_definitions', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('key')->unique();  // Unique access key identifier for React elements
            $table->string('entity_type');  // Targets model types like App\Models\Package
            $table->enum('field_type', [
                'text',
                'textarea',
                'number',
                'boolean',
                'select',
                'date',
            ]);

            $table->text('description')->nullable();
            $table->json('options')->nullable(); // Holds dynamic drop-down select values
            $table->boolean('is_required')->default(false);
            $table->boolean('is_active')->default(true);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
            
            $table->index([
                'entity_type',
                'is_active',
            ]);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('custom_field_definitions');
    }
};