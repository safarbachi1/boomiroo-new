<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('special_days', function (Blueprint $table) {
            $table->id();
            $table->date('date');
            $table->enum('type', ['peak', 'holiday']);
            $table->timestamps();

            $table->unique(['date', 'type']); // جلوگیری از ثبت روز تکراری با نوع یکسان
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('special_days');
    }
};
