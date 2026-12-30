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
        Schema::table('passengers', function (Blueprint $table) {
            $table->dropColumn('is_boombaan');
            $table->unsignedTinyInteger('type')->default(0);
            $table->string('national_code')->nullable();
            $table->string('postal_code')->nullable();
            $table->string('father_name')->nullable();
            $table->string('nationality')->nullable();
            $table->foreignId('religion_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('mazhab_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('bank_type_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('education_id')->nullable()->constrained()->nullOnDelete();
            $table->string('marital_status')->nullable();
            $table->string('sheba_number')->nullable();
            $table->unsignedBigInteger('branch_head_id')->nullable();
            $table->string('national_card_image')->nullable();
            $table->string('birth_certificate_image')->nullable();
            $table->string('tour_leader_card_image')->nullable();
        });
    }
    
    public function down()
    {
        Schema::table('passengers', function (Blueprint $table) {
            $table->boolean('is_boombaan')->default(false);
            $table->dropColumn([
                'type', 'national_code', 'postal_code', 'father_name',
                'education', 'nationality', 'religion', 'mazhab',
                'marital_status', 'bank_type', 'sheba_number',
                'branch_head_id', 'national_card_image',
                'birth_certificate_image', 'tour_leader_card_image'
            ]);
        });
    }
};
