<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();

            $table->foreignId('booking_id')
                ->constrained()
                ->cascadeOnDelete();

            $table->string('gateway', 50);

            // Your Internal Unique Tracking Reference (Generated instantly by Laravel)
             // Isolated internal reference ensures checkout loops never throw unique database collisions
            $table->string('payment_reference', 100)->unique(); 

            // Different gateways have different transaction/reference semantics, and some gateway identifiers may only be unique within that gateway
            // The Bank's Reference (Kept nullable until the webhook/callback verifies success)
            $table->string('gateway_transaction_id', 100)->nullable(); 
            $table->decimal('amount', 10, 2);
            $table->string('currency', 3)
                ->default('USD');

            $table->enum('status', [
                'pending',
                'completed',
                'failed',
                'refunded',
            ])->default('pending');

            $table->json('raw_response')->nullable();
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();

            // High-performance search indexing for admin dashboards and webhooks
            $table->index(['booking_id', 'status']);
            $table->index('gateway');
            $table->index('gateway_transaction_id'); // Critical for looking up bookings via incoming gateway webhooks
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};