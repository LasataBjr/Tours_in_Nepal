<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('booking_travellers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('booking_id')
                ->constrained()
                ->cascadeOnDelete();

            $table->string('first_name');
            $table->string('last_name');
            $table->unsignedInteger('age');
            $table->enum('traveller_type', [
                'adult',
                'child',
            ]);

            $table->enum('gender', [
                'male',
                'female',
                'other',
                'prefer_not_to_say',
            ])->nullable();

            $table->string('nationality', 100)->nullable();
            $table->string('passport_number', 100)->nullable();
            $table->boolean('visa_required')->default(false);
            $table->timestamps();
            // Accelerates internal passenger category auditing counts
            $table->index([
                'booking_id',
                'traveller_type',
            ]);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('booking_travellers');
    }
};