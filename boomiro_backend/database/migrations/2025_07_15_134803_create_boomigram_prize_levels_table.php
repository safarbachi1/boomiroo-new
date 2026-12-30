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
        Schema::create('boomigram_prize_levels', function (Blueprint $table) {
            $table->id();
            $table->enum('view_type', ['post', 'story']);
            $table->string('level_key');
            $table->string('level_label');
            $table->unsignedBigInteger('prize_amount')->default(0);
            $table->timestamps();
        
            $table->unique(['view_type', 'level_key']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('boomigram_prize_rules');
    }
};
