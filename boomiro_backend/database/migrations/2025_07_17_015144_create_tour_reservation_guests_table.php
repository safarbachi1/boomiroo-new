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
        Schema::create('tour_reservation_guests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tour_reservation_id')->constrained()->onDelete('cascade');
            $table->string('full_name');
            $table->string('national_code');
            $table->enum('gender', [0, 1]); // 0 => زن, 1 => مرد
            $table->date('birth_date');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tour_reservation_guests');
    }
};
