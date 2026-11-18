
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            // Preserve the gateway's payment initiation identifier.
            // Example: Khalti pidx.
            $table->string('gateway_payment_id', 150)
                ->nullable()
                ->after('payment_reference');

        });

        Schema::table('payments', function (Blueprint $table) {
            $table->enum('status', [
                'pending',
                'awaiting_verification',
                'completed',
                'failed',
                'cancelled',
                'refunded',
            ])->default('pending')->change();
        });
    }

    public function down(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->enum('status', [
                'pending',
                'awaiting_verification',
                'completed',
                'failed',
                'refunded',
            ])->default('pending')->change();

            $table->dropColumn('gateway_payment_id');
        });
    }
};
