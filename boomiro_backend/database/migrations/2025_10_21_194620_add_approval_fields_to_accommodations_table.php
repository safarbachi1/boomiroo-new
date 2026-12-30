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
        Schema::table('accommodations', function (Blueprint $table) {
            // فیلدهای تایید
            $table->timestamp('approved_at')->nullable()->after('status_step');
            $table->unsignedBigInteger('approved_by')->nullable()->after('approved_at');
            
            // فیلدهای رد
            $table->timestamp('rejected_at')->nullable()->after('approved_by');
            $table->unsignedBigInteger('rejected_by')->nullable()->after('rejected_at');
            $table->text('rejection_reason')->nullable()->after('rejected_by');
            
            // اضافه کردن foreign key برای approved_by
            $table->foreign('approved_by')->references('id')->on('users')->onDelete('set null');
            
            // اضافه کردن foreign key برای rejected_by
            $table->foreign('rejected_by')->references('id')->on('users')->onDelete('set null');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('accommodations', function (Blueprint $table) {
            // حذف foreign key ها
            $table->dropForeign(['approved_by']);
            $table->dropForeign(['rejected_by']);
            
            // حذف فیلدها
            $table->dropColumn([
                'approved_at',
                'approved_by',
                'rejected_at',
                'rejected_by',
                'rejection_reason'
            ]);
        });
    }
};
