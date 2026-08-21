<!-- Tour Packages -->


<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('packages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')
                ->constrained()
                ->restrictOnDelete();

            $table->string('title');
            $table->string('slug')->unique();
            $table->string('short_description')->nullable();
            $table->longText('description')->nullable();
            $table->unsignedInteger('duration_days');
            $table->unsignedInteger('duration_nights')->nullable();
            $table->string('difficulty')->nullable();
            $table->string('group_type')->nullable();
            $table->boolean('featured')->default(false)->index(); // Indexed for high-speed home carousel loading
            $table->enum('status', [
                'draft',
                'active',
                'archived',
            ])->default('draft');

            // When a user filters treks by category and visibility status on the React frontend, 
            // MySQL should execute an index scan rather than a full table read
            $table->index(['status', 'category_id']);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('packages');
    }
};