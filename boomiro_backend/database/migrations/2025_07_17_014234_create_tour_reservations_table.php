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
        Schema::create('tour_reservations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('passenger_id')->constrained()->onDelete('cascade');
            $table->foreignId('tour_id')->constrained()->onDelete('cascade');
            $table->foreignId('discount_id')->nullable()->constrained()->onDelete('set null');

            $table->unsignedInteger('guests_count')->default(1);
            $table->enum('status', [
                'draft',
                'request_sent',
                'awaiting_host',
                'awaiting_payment',
                'rejected',
                'paid',
                'in_progress',
                'completed',
                'cancelled',
                'expired',
                'refunded',
            ])->default('draft');  
            $table->string('tracking_code')->nullable();

            $table->timestamp('cancelled_at')->nullable();
            $table->timestamp('approved_at')->nullable();

            $table->unsignedBigInteger('final_price')->nullable();

            $table->timestamp('sent_confirm_date_time')->nullable();
            $table->timestamp('confirm_date_time')->nullable();
            $table->timestamp('expire_confirm_date_time')->nullable();

            $table->timestamp('sent_payment_date_time')->nullable();
            $table->timestamp('payment_date_time')->nullable();
            $table->timestamp('expire_payment_date_time')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tour_reservations');
    }
};
