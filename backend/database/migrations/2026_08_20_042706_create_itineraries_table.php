<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('itineraries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('package_id')
                ->constrained()
                ->cascadeOnDelete();

            $table->unsignedInteger('day_number');
            $table->string('title');
            $table->longText('description')->nullable();
            $table->string('accommodation')->nullable();
            $table->boolean('breakfast_included')->default(false);
            $table->boolean('lunch_included')->default(false);
            $table->boolean('dinner_included')->default(false);
            $table->timestamps();
            // Built-in unique key protects against day timeline overlap anomalies
            $table->unique([
                'package_id',
                'day_number',
            ]);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('itineraries');
    }
};