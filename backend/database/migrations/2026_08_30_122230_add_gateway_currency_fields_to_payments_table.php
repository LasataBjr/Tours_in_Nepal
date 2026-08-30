<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->decimal('gateway_amount', 10, 2)
                ->nullable()
                ->after('amount');

            $table->string('gateway_currency', 3)
                ->nullable()
                ->after('currency');

            $table->decimal('exchange_rate', 12, 6)
                ->nullable()
                ->after('gateway_currency');
        });
    }

    public function down(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->dropColumn([
                'gateway_amount',
                'gateway_currency',
                'exchange_rate',
            ]);
        });
    }
};