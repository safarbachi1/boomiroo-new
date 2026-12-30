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
        Schema::create('gift_codes', function (Blueprint $table) {
            $table->id();
            $table->string('code', 20)->unique()->comment('کد هدیه');
            $table->unsignedInteger('amount')->comment('مبلغ هدیه (به ریال)');
            $table->text('description')->nullable()->comment('توضیحات کد هدیه');
            $table->timestamp('expires_at')->nullable()->comment('تاریخ انقضا');
            $table->unsignedInteger('max_uses')->nullable()->comment('حداکثر تعداد استفاده');
            $table->unsignedInteger('used_count')->default(0)->comment('تعداد استفاده شده');
            $table->boolean('is_active')->default(true)->comment('وضعیت فعال/غیرفعال');
            $table->unsignedBigInteger('created_by')->nullable()->comment('ایجادکننده کد');
            $table->string('user_type_restriction', 20)->default('all')->comment('محدودیت نوع کاربر');
            $table->unsignedInteger('min_wallet_amount')->nullable()->comment('حداقل موجودی کیف پول برای استفاده');
            $table->unsignedInteger('max_wallet_amount')->nullable()->comment('حداکثر موجودی کیف پول برای استفاده');
            $table->timestamps();

            $table->index(['code', 'is_active']);
            $table->index(['expires_at']);
            $table->index(['user_type_restriction']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('gift_codes');
    }
};
