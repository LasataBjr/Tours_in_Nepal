<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('settings', function (Blueprint $table) {
            $table->id();
            $table->string('group')->default('general'); // e.g., 'general', 'contact', 'social'
            $table->string('key')->unique();             // e.g., 'site_title', 'contact_email'
            $table->text('value')->nullable();           // e.g., 'Tours in Nepal', 'info@allnepaltour.com'
            $table->string('type')->default('string');   // 'string', 'boolean', 'text'
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('settings');
    }
};