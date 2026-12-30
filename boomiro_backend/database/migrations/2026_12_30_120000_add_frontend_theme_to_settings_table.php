<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('settings', 'frontend_theme')) {
            Schema::table('settings', function (Blueprint $table) {
                $table->string('frontend_theme', 32)->default('classic')->after('theme_color');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('settings', 'frontend_theme')) {
            Schema::table('settings', function (Blueprint $table) {
                $table->dropColumn('frontend_theme');
            });
        }
    }
};
