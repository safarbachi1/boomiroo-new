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
        Schema::create('gift_code_usages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('gift_code_id')->constrained('gift_codes')->onDelete('cascade')->comment('کد هدیه');
            $table->foreignId('passenger_id')->constrained('passengers')->onDelete('cascade')->comment('کاربر استفاده‌کننده');
            $table->unsignedInteger('amount')->comment('مبلغ دریافتی (به ریال)');
            $table->timestamp('used_at')->comment('زمان استفاده');
            $table->text('description')->nullable()->comment('توضیحات استفاده');
            $table->timestamps();

            $table->index(['gift_code_id', 'passenger_id']);
            $table->index(['passenger_id']);
            $table->index(['used_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('gift_code_usages');
    }
};
