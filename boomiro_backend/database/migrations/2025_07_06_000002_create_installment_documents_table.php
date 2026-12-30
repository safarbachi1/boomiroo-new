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
        Schema::create('installment_documents', function (Blueprint $table) {
            $table->id()->comment('شناسه یکتای مدرک');
            $table->foreignId('installment_request_id')->constrained('installment_requests')->onDelete('cascade')->comment('ارتباط با درخواست اقساط مربوطه');
            $table->string('type')->comment('نوع مدرک (مثلا: کارت ملی، فیش حقوقی، ضامن و...)');
            $table->string('path')->comment('مسیر ذخیره سازی فایل مدرک');
            $table->timestamps();
        });
    }
};
