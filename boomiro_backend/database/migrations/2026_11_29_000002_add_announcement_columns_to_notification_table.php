<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('notification', function (Blueprint $table) {
            if (! Schema::hasColumn('notification', 'source')) {
                $table->string('source')->default('manual')->after('message')->index();
            }

            if (! Schema::hasColumn('notification', 'province_id')) {
                $table->unsignedBigInteger('province_id')->nullable()->after('source')->index();
            }

            if (! Schema::hasColumn('notification', 'milestone_key')) {
                $table->string('milestone_key')->nullable()->unique()->after('province_id');
            }
        });
    }

    public function down(): void
    {
        Schema::table('notification', function (Blueprint $table) {
            $columns = array_values(array_filter(
                ['milestone_key', 'province_id', 'source'],
                fn (string $col): bool => Schema::hasColumn('notification', $col)
            ));

            if ($columns !== []) {
                $table->dropColumn($columns);
            }
        });
    }
};
