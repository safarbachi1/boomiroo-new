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
        Schema::create('passenger_wallet_transactions', function (Blueprint $table) {
            $table->id()->comment('شناسه یکتای تراکنش کیف پول');
            $table->unsignedBigInteger('reservation_id')->nullable()->comment('شناسه رزرو مرتبط (در صورت وجود)');
            $table->unsignedBigInteger('before_wallet')->comment('موجودی کیف پول قبل از تراکنش (به ریال)');
            $table->unsignedBigInteger('after_wallet')->comment('موجودی کیف پول بعد از تراکنش (به ریال)');
            $table->unsignedBigInteger('amount')->comment('مبلغ تراکنش (به ریال)');
            $table->tinyInteger('type')->comment('نوع تراکنش: 1-شارژ، 2-کسر (مطابق با ثابت TYPES مدل)');
            $table->tinyInteger('section')->comment('بخش مربوطه: 1-اقامتگاه، 2-تور، 3-پرواز، 4-اتوبوس، 5-هتل، 6-غذا، 7-پنل، 8-شارژ (مطابق با ثابت SECTIONS مدل)');
            $table->foreignId('passenger_id')->constrained('passengers')->onDelete('cascade')->comment('ارتباط با کاربر مسافر');
            $table->tinyInteger('state')->default(1)->comment('وضعیت تراکنش: 1-ثبت اولیه، 2-ثبت اولیه، 3-درگاه پرداخت، 4-موفق (مطابق با ثابت STATES مدل)');
            $table->boolean('online_payment')->default(false)->comment('آیا تراکنش از طریق درگاه پرداخت انجام شده؟');
            $table->text('description')->nullable()->comment('توضیحات تراکنش');
            $table->unsignedBigInteger('passenger_wallet_transactionable_id')->nullable()->comment('شناسه Polymorphic مربوطه');
            $table->string('passenger_wallet_transactionable_type')->nullable()->comment('نوع Polymorphic مربوطه');
            $table->timestamps();
            
            $table->index(['passenger_id']);
            $table->index(['reservation_id']);
            $table->index(
                ['passenger_wallet_transactionable_id', 'passenger_wallet_transactionable_type'],
                'pwt_transactionable_index'
            );

        });
    }

    /**
     * Reverse the migrations.
     */
    public function down()
    {
        Schema::dropIfExists('passenger_wallet_transactions');
    }
};