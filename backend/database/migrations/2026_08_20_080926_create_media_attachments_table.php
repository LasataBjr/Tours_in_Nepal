<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('media_attachments', function (Blueprint $table) {
            $table->id();
            // Link to your central media engine file catalog
            $table->foreignId('media_id')
                ->constrained('media')
                ->cascadeOnDelete();

            // Native polymorphic target mapping components
            $table->string('attachable_type');
            $table->unsignedBigInteger('attachable_id');
            
            // Collection isolation label (e.g., 'cover', 'gallery', 'banner')
            $table->string('collection', 50)->default('default');
            
            // Sequence counter field for manual image slider sorting adjustments
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();

            // High-speed complex index configuration for optimized api delivery matrices
            $table->index([
                'attachable_type', 
                'attachable_id', 
                'collection', 
                'sort_order'
            ], 'media_attachments_sorting_index');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('media_attachments');
    }
};