<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create(
            'installment_reminder_dispatches',
            function (Blueprint $table) {
                $table->id();

                $table->unsignedBigInteger(
                    'installment_payment_id'
                );

                $table->string(
                    'reminder_type',
                    40
                );

                $table->date('due_date')->nullable();
                $table->dateTime('dispatched_at')->nullable();
                $table->text('error_message')->nullable();

                $table->timestamps();

                $table->unique(
                    [
                        'installment_payment_id',
                        'reminder_type',
                    ],
                    'ird_payment_type_unique'
                );

                $table->index(
                    'installment_payment_id',
                    'ird_payment_idx'
                );
            }
        );
    }

    public function down(): void
    {
        Schema::dropIfExists(
            'installment_reminder_dispatches'
        );
    }
};
