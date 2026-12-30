<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('announcement_settings')) {
            Schema::create('announcement_settings', function (Blueprint $table) {
                $table->id();
                $table->boolean('auto_accommodation_enabled')->default(true);
                $table->boolean('auto_tour_enabled')->default(true);
                $table->unsignedInteger('accommodation_batch_size')->default(5);
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('announcement_settings');
    }
};
