<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('blog_posts', function (Blueprint $table) {
            $table->id();
            //Core Content
            $table->string('title');
            $table->string('slug')->unique();
            $table->text('excerpt')->nullable();
            $table->longText('content');

            //Publishing
            $table->enum('status', [
                'draft',
                'published',
                'archived',
            ])->default('draft');

            $table->timestamp('published_at')->nullable();

            // Author
            $table->foreignId('author_id')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            // SEO     
            $table->string('meta_title')->nullable();
            $table->text('meta_description')->nullable();
            /*            
            | Featured Media
            | The actual image remains in the Media system.
            | This only points to the media asset used as the
            | primary featured image.
            */
            $table->foreignId('featured_media_id')
                ->nullable()
                ->constrained('media')
                ->nullOnDelete();

            $table->timestamps();

            //Performance Indexes
            $table->index([
                'status',
                'published_at',
            ]);

            $table->index([
                'author_id',
            ]);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('blog_posts');
    }
};