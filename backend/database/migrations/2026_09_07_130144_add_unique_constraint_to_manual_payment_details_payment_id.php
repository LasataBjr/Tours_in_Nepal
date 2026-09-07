<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('manual_payment_details', function (Blueprint $table) {
            $table->unique(
                'payment_id',
                'manual_payment_details_payment_id_unique'
            );
        });
    }

    public function down(): void
    {
        Schema::table('manual_payment_details', function (Blueprint $table) {
            $table->dropUnique(
                'manual_payment_details_payment_id_unique'
            );
        });
    }
};