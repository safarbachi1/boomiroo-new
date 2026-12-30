<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('chats', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('sender_id');     // آی‌دی ارسال‌کننده
            $table->string('sender_type');              // passenger | host | admin
            $table->unsignedBigInteger('receiver_id');  // آی‌دی دریافت‌کننده
            $table->string('receiver_type');            // passenger | host | admin
            $table->unsignedBigInteger('reservation_id')->nullable(); // اگر رزروی مرتبط بود
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('chats');
    }
};
