<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('manual_payment_details', function (Blueprint $table) {
            $table->timestamp('submitted_at')
                ->nullable()
                ->after('sender_country');
        });
    }

    public function down(): void
    {
        Schema::table('manual_payment_details', function (Blueprint $table) {
            $table->dropColumn('submitted_at');
        });
    }
};