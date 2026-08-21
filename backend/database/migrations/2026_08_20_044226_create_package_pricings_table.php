<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('package_pricings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('package_id')
                ->constrained()
                ->cascadeOnDelete();
            $table->enum('traveller_type', [
                'adult',
                'child',
            ]);
            $table->unsignedInteger('min_travellers');
            $table->unsignedInteger('max_travellers')->nullable();
            $table->decimal('price_per_person', 10, 2);
            $table->string('currency', 3)->default('USD');
            // Administrative active state switch toggle
            $table->boolean('status')->default(true)->index();             
            // Engine-level protection against configuration collisions
            $table->unique(['package_id', 'traveller_type', 'min_travellers'], 'pkg_type_min_unique');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('package_pricings');
    }
};