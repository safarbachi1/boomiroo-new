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
        Schema::table('reservation_tables', function (Blueprint $table) {
            Schema::table('tour_reservations', function (Blueprint $table) {
                $table->unsignedTinyInteger('payment_type')->default(0)->after('status');
            });
    
            Schema::table('accommodation_reservations', function (Blueprint $table) {
                $table->unsignedTinyInteger('payment_type')->default(0)->after('status');
            });
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('reservation_tables', function (Blueprint $table) {
            //
        });
    }
};
