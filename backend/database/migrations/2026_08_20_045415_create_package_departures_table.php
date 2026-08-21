<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('package_departures', function (Blueprint $table) {
            $table->id();
            $table->foreignId('package_id')
                ->constrained()
                ->cascadeOnDelete();

            $table->date('start_date');
            $table->date('end_date');
            $table->unsignedInteger('max_travellers');
            $table->enum('status', [
                'scheduled',
                'full',
                'cancelled',
                'completed',
            ])->default('scheduled');

            $table->timestamps();

            $table->index([
                'package_id',
                'start_date', 
                'status'
            ], 'pkg_departure_lookup_index'
            );
            
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('package_departures');
    }
};