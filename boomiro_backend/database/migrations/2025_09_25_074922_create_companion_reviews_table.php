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
        Schema::create('companion_reviews', function (Blueprint $table) {
            $table->id();
            $table->string('name')->comment('نام فرد نظر دهنده');
            $table->string('avatar')->nullable()->comment('آواتار');
            $table->tinyInteger('rating')->unsigned()->comment('امتیاز از 1 تا 5');
            $table->text('comment')->comment('متن نظر');
            $table->boolean('is_active')->default(true)->comment('وضعیت فعال/غیرفعال');
            $table->timestamps();
            
            $table->index(['is_active', 'rating']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('companion_reviews');
    }
};