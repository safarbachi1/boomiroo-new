<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reservation_reminder_dispatches', function (Blueprint $table) {
            $table->id();

            $table->string('reservation_type', 32);
            $table->unsignedBigInteger('reservation_id');
            $table->unsignedSmallInteger('hours_before_start');

            $table->dateTime('start_at')->nullable();
            $table->dateTime('dispatched_at')->nullable();

            $table->text('error_message')->nullable();

            $table->timestamps();

            $table->unique(
                [
                    'reservation_type',
                    'reservation_id',
                    'hours_before_start',
                ],
                'rrd_unique_reservation_hour'
            );

            $table->index(
                [
                    'reservation_type',
                    'reservation_id',
                ],
                'rrd_reservation_idx'
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reservation_reminder_dispatches');
    }
};
