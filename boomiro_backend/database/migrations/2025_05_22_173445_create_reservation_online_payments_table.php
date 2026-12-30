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
        Schema::create('reservation_online_payments', function (Blueprint $table) {
            $table->id();
            $table->morphs('reservationable', 'res_pay_reservable_index');
            $table->string('ref_id')->nullable();
            $table->string('authority')->nullable();
            $table->unsignedBigInteger('amount');
            $table->tinyInteger('state')->default(1); // مطابق const STATES
            $table->boolean('complete')->default(false);
            $table->timestamp('compeleted_at')->nullable();
            $table->boolean('verify')->default(false);
            $table->timestamp('verified_at')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('reservation_online_payments');
    }
};
