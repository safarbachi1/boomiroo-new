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
        Schema::create('alerts', function (Blueprint $table) {
            $table->id()->comment('شناسه یکتای اعلان');
            $table->string('title')->comment('عنوان اعلان');
            $table->text('message')->comment('متن پیام اعلان');
            $table->string('category')->comment('دسته‌بندی اعلان');
            $table->string('type')->default('info')->comment('نوع اعلان: اطلاع‌رسانی، هشدار، موفقیت، خطا');
            $table->string('priority')->default('medium')->comment('اولویت اعلان: کم، متوسط، زیاد، فوری');
            $table->string('alertable_type')->nullable()->comment('نوع مدل مرتبط');
            $table->unsignedBigInteger('alertable_id')->nullable()->comment('شناسه مدل مرتبط');
            $table->foreignId('passenger_id')->constrained('passengers')->onDelete('cascade')->comment('شناسه مسافر دریافت‌کننده اعلان');
            $table->boolean('is_read')->default(false)->comment('وضعیت خوانده شدن اعلان');
            $table->timestamp('read_at')->nullable()->comment('زمان خوانده شدن اعلان');
            $table->json('metadata')->nullable()->comment('اطلاعات اضافی به صورت JSON');
            $table->timestamp('expires_at')->nullable()->comment('زمان انقضای اعلان');
            $table->timestamps();
            $table->index(['passenger_id', 'is_read'])->comment('ایندکس برای جستجوی سریع‌تر اعلان‌های خوانده نشده مسافر');
            $table->index(['category', 'is_read'])->comment('ایندکس برای جستجوی سریع‌تر اعلان‌های یک دسته');
            $table->index(['alertable_type', 'alertable_id'], 'alerts_alertable_index')->comment('ایندکس برای رابطه چند ریختی');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('alerts');
    }
};
