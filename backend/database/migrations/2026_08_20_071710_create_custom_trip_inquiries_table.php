<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('custom_trip_inquiries', function (Blueprint $table) {
            $table->id();
            // Prevent deleting a customer if they have an active business inquiry lead
            $table->foreignId('customer_id')
                ->constrained()
                ->restrictOnDelete();
            // Nullable: Supports completely custom itineraries built from scratch
            $table->foreignId('package_id')
                ->nullable()
                ->constrained()
                ->nullOnDelete();

            $table->date('travel_date')->nullable();
            $table->boolean('flexible_date')->default(false);
            $table->unsignedInteger('traveller_count');
            // Budget tracking with multi-currency separation
            $table->decimal('budget', 10, 2)->nullable();
            $table->string('budget_currency', 3)->default('USD'); // 'USD', 'NPR', 'EUR'
            $table->text('message')->nullable();
            // Complete sales lifecycle pipeline state machine
            $table->enum('status', [
                'new',
                'contacted',
                'in_progress',
                'quoted',
                'accepted',
                'converted',
                'closed',
                'cancelled',
            ])->default('new');
            // Internal administration notes container (Hidden from public views)
            $table->text('admin_notes')->nullable();
            $table->timestamps();
            // Compound index for the administrative dashboard workflow queues
            $table->index([
                'status',
                'created_at',
            ]);

            $table->index('travel_date');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('custom_trip_inquiries');
    }
};