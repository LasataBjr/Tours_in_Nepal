<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('manual_payment_details', function (Blueprint $table) {
            $table->id();
            $table->foreignId('payment_id')
                ->constrained('payments')
                ->cascadeOnDelete()
                ->unique();

            $table->string('transfer_reference', 100)->nullable();
            $table->string('mtcn', 50)->nullable();
            $table->string('sender_full_name', 150)->nullable();
            $table->string('sender_country', 100)->nullable();
            $table->timestamps();
            $table->index('transfer_reference');
            $table->index('mtcn');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('manual_payment_details');
    }
};