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
        Schema::create('installment_verifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('passenger_id')->nullable()->constrained()->cascadeOnDelete();
            $table->string('national_code', 10)->index()->unique();
            $table->boolean('is_verified')->default(false);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('installment_verifications');
    }
};
