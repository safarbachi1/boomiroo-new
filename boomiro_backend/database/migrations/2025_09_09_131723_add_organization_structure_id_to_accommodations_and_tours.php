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
            $table->unsignedBigInteger('organization_structure_id')->nullable()->after('village_id');
            $table->foreign('organization_structure_id')->references('id')->on('organizational_structures')->nullOnDelete();
        });

        Schema::table('tours', function (Blueprint $table) {
            $table->unsignedBigInteger('organization_structure_id')->nullable()->after('accommodation_id');
            $table->foreign('organization_structure_id')->references('id')->on('organizational_structures')->nullOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('accommodations', function (Blueprint $table) {
            $table->dropForeign(['organization_structure_id']);
            $table->dropColumn('organization_structure_id');
        });
        Schema::table('tours', function (Blueprint $table) {
            $table->dropForeign(['organization_structure_id']);
            $table->dropColumn('organization_structure_id');
        });
    }
};
