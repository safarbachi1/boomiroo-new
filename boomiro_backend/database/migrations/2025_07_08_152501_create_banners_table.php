<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('banners', function (Blueprint $table) {
            $table->id();
            $table->string('title')->nullable()->comment('عنوان بنر (نمایشی/اختیاری)');
            $table->text('description')->nullable()->comment('توضیح متنی برای بنر (نمایشی/اختیاری)');
            $table->string('image_desktop')->comment('آدرس تصویر بنر برای نمایش دسکتاپ');
            $table->string('image_mobile')->nullable()->comment('آدرس تصویر بنر برای موبایل');
            $table->enum('type', ['accommodation', 'tour', 'event', 'custom'])->default('custom')->comment('نوع بنر');
            $table->enum('position', ['homepage', 'listing_top', 'sidebar', 'landing'])->default('homepage')->comment('محل نمایش بنر');
            $table->boolean('is_active')->default(true)->comment('آیا بنر فعال است؟');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('banners');
    }
};
