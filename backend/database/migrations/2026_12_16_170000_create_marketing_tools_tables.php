<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('mt_categories', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->string('slug', 140)->unique();
            $table->string('content_type', 30)->default('both'); // both | image | text
            $table->string('status', 30)->default('Active');
            $table->timestamps();
        });

        Schema::create('mt_subcategories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained('mt_categories')->cascadeOnDelete();
            $table->string('name', 120);
            $table->string('slug', 140);
            $table->timestamps();
        });

        Schema::create('mt_contents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained('mt_categories')->cascadeOnDelete();
            $table->foreignId('subcategory_id')->nullable()->constrained('mt_subcategories')->nullOnDelete();
            $table->string('content_type', 20); // image | text
            $table->string('title', 180);
            $table->text('text_body')->nullable();
            $table->string('image_path')->nullable();
            $table->string('default_caption', 255)->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('mt_saved_contents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('source_content_id')->nullable()->constrained('mt_contents')->nullOnDelete();
            $table->foreignId('category_id')->nullable()->constrained('mt_categories')->nullOnDelete();
            $table->foreignId('subcategory_id')->nullable()->constrained('mt_subcategories')->nullOnDelete();
            $table->string('content_type', 20); // image | text
            $table->string('title', 180);
            $table->text('text_body')->nullable();
            $table->string('image_path')->nullable();
            $table->json('meta')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('mt_saved_contents');
        Schema::dropIfExists('mt_contents');
        Schema::dropIfExists('mt_subcategories');
        Schema::dropIfExists('mt_categories');
    }
};
