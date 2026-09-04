<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->decimal('base_exchange_rate', 12, 6)
                ->nullable()
                ->after('exchange_rate');

            $table->decimal('fx_buffer_percent', 5, 2)
                ->nullable()
                ->after('base_exchange_rate');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->dropColumn([
                'base_exchange_rate',
                'fx_buffer_percent',
            ]);
        });
    }
};