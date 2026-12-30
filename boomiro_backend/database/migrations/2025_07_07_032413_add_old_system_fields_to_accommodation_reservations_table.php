<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up()
    {
        Schema::table('accommodation_reservations', function (Blueprint $table) {
            $table->dateTime('sent_confirm_date_time')->nullable();
            $table->dateTime('confirm_date_time')->nullable();
            $table->dateTime('expire_confirm_date_time')->nullable();
            $table->dateTime('sent_payment_date_time')->nullable();
            $table->dateTime('payment_date_time')->nullable();
            $table->dateTime('expire_payment_date_time')->nullable();
            $table->boolean('late_arrival_state')->default(false);
            $table->dateTime('late_arrival_time')->nullable();
            $table->text('not_confirm_comment')->nullable();
            // $table->unsignedBigInteger('not_confirm_comment_reason_id')->nullable();
            $table->dateTime('cancel_request_date_time')->nullable();
            $table->decimal('cancel_return_price', 10, 2)->nullable();
            // $table->foreign('not_confirm_comment_reason_id')->references('id')->on('reasons');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('accommodation_reservations', function (Blueprint $table) {
            //
        });
    }
};
