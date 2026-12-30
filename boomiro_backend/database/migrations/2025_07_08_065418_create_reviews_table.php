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
        Schema::create('reviews', function (Blueprint $table) {
            $table->id();
            $table->foreignId('passenger_id')->constrained()->onDelete('cascade');

            $table->text('message');

            $table->tinyInteger('accuracy')->unsigned();  
            $table->tinyInteger('cleanliness')->unsigned(); 
            $table->tinyInteger('communication')->unsigned();
            $table->tinyInteger('value')->unsigned();          

            $table->tinyInteger('overall_rating')->unsigned(); 

            $table->text('admin_reply')->nullable(); 

            $table->morphs('reviewable');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('reviews');
    }
};
