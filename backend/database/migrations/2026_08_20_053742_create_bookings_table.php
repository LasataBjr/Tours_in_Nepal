<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bookings', function (Blueprint $table) {
            $table->id();
            // Financial protective constraints
            $table->foreignId('customer_id')
                ->constrained()
                ->restrictOnDelete();

            $table->foreignId('package_id')
                ->constrained()
                ->restrictOnDelete();

            //Not every package necessarily has fixed departures.
            $table->foreignId('package_departure_id')
                ->nullable()
                ->constrained()
                ->nullOnDelete();

            // Nullable: Filled with specific date string if choosing an open flexible private tour
            $table->date('custom_start_date')->nullable();
            // High-speed guest tracking identifier
            $table->string('booking_reference')->unique();
            $table->enum('status', [
                'pending',
                'awaiting_payment',
                'confirmed',
                'cancelled',
                'expired',
                'completed',
            ])->default('pending');

            $table->unsignedInteger('traveller_count');
            $table->decimal('subtotal', 10, 2);
            $table->decimal('discount_amount', 10, 2)->default(0);
            $table->decimal('total_amount', 10, 2);
            $table->string('currency', 3)->default('USD');
            $table->text('special_requests')->nullable();
            $table->timestamps();
            // Analytical indexing to accelerate real-time real capacity calculations
            $table->index([
                'package_id',
                'status',
            ]);
            $table->index([
                'package_departure_id',
                'status',
            ]);
            $table->index('custom_start_date'); // Added to accelerate date searches for private bookings
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bookings');
    }
};