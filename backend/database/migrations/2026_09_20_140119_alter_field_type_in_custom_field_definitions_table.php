<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // If you are using MySQL, alter the enum definition directly:
        DB::statement("ALTER TABLE custom_field_definitions MODIFY COLUMN field_type ENUM('text', 'textarea', 'number', 'boolean', 'select', 'date', 'json') NOT NULL;");
    }

    public function down(): void
    {
        // Revert back if needed (optional)
        DB::statement("ALTER TABLE custom_field_definitions MODIFY COLUMN field_type ENUM('text', 'textarea', 'number', 'boolean', 'select', 'date') NOT NULL;");
    }
};