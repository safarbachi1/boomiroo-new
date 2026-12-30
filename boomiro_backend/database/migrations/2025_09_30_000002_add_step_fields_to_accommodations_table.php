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
            // فیلدهای مربوط به مراحل ثبت (فیلدهای جدید)
            $table->integer('listing_step')->default(1)->comment('مرحله فعلی ثبت');
            $table->enum('status_step', ['incomplete', 'pending_approval', 'published', 'rejected', 'draft'])
                ->default('incomplete')->comment('وضعیت اقامتگاه');
            
        
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('accommodations', function (Blueprint $table) {
            $table->dropColumn([
                'listing_step',
                'status',
                'bedrooms',
                'floors_number',
                'min_stay',
                'seasonal_pricing',
                'discounts',
                'duration_discounts',
                'additional_features',
                'safety_features',
                'additional_rules',
            ]);
        });
    }
};
