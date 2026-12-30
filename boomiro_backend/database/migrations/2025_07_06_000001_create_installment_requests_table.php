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
        Schema::create('installment_requests', function (Blueprint $table) {
            $table->id()->comment('شناسه یکتای درخواست اقساط');
            $table->foreignId('passenger_id')->constrained('passengers')->onDelete('cascade')->comment('ارتباط با کاربر مسافر');
            $table->foreignId('accommodation_id')->constrained('accommodations')->onDelete('cascade')->comment('ارتباط با اقامتگاه مربوطه');
            $table->unsignedBigInteger('price')->comment('مبلغ کل رزرو به ریال');
            $table->enum('status', ['pending_review', 'approved', 'rejected'])->default('pending_review')->comment('وضعیت درخواست: در انتظار بررسی، تایید شده، رد شده');
            $table->text('info')->nullable()->comment('اطلاعات تکمیلی درخواست دهنده');
            $table->text('admin_comment')->nullable()->comment('توضیحات ادمین در مورد درخواست');
            $table->unsignedTinyInteger('installments_count')->nullable()->comment('تعداد اقساط پیشنهادی');
            $table->unsignedBigInteger('down_payment')->nullable()->comment('پیش پرداخت به ریال');
            $table->timestamps();
        });
    }
};
