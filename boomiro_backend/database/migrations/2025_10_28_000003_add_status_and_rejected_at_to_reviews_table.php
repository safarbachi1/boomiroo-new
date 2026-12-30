<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('reviews', function (Blueprint $table) {
            // اضافه کردن فیلد status با مقادیر پیش‌فرض
            $table->enum('status', ['pending', 'approved', 'rejected'])
                  ->default('pending')
                  ->after('is_approved')
                  ->comment('وضعیت نظر: pending=در انتظار، approved=تأیید شده، rejected=رد شده');
            
            // اضافه کردن فیلد rejected_at
            $table->timestamp('rejected_at')
                  ->nullable()
                  ->after('approved_at')
                  ->comment('زمان رد نظر');
        });

        // به‌روزرسانی داده‌های موجود بر اساس is_approved
        DB::table('reviews')->where('is_approved', true)->update(['status' => 'approved']);
        DB::table('reviews')->where('is_approved', false)->update(['status' => 'pending']);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('reviews', function (Blueprint $table) {
            $table->dropColumn(['status', 'rejected_at']);
        });
    }
};
