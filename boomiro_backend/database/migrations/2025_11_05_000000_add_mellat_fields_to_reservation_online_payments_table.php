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
        Schema::table('reservation_online_payments', function (Blueprint $table) {
            $table->string('gateway')->nullable()->after('reservationable_id');
            $table->bigInteger('sale_order_id')->nullable()->after('ref_id');
            $table->bigInteger('sale_reference_id')->nullable()->after('sale_order_id');
            $table->string('settle_response_code')->nullable()->after('verified_at');
            $table->timestamp('settled_at')->nullable()->after('settle_response_code');
            $table->boolean('settled')->default(false)->after('settled_at');
            $table->text('additional_data')->nullable()->after('amount');
            $table->string('payer_id')->nullable()->after('additional_data');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('reservation_online_payments', function (Blueprint $table) {
            $table->dropColumn([
                'gateway',
                'sale_order_id',
                'sale_reference_id',
                'settle_response_code',
                'settled_at',
                'settled',
                'additional_data',
                'payer_id',
            ]);
        });
    }
};
