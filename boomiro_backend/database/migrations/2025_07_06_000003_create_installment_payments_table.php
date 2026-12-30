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
        Schema::create('installment_payments', function (Blueprint $table) {
            $table->id()->comment('شناسه یکتای قسط');
            $table->foreignId('installment_request_id')->constrained('installment_requests')->onDelete('cascade')->comment('ارتباط با درخواست اقساط مربوطه');
            $table->unsignedTinyInteger('installment_number')->comment('شماره قسط (از 1 شروع می‌شود)');
            $table->unsignedBigInteger('amount')->comment('مبلغ قسط به ریال');
            $table->date('due_date')->comment('تاریخ سررسید پرداخت');
            $table->boolean('is_paid')->default(false)->comment('وضعیت پرداخت: پرداخت شده/نشده');
            $table->timestamp('paid_at')->nullable()->comment('تاریخ و زمان پرداخت در صورت پرداخت شده');
            $table->timestamps();
        });
    }
};
