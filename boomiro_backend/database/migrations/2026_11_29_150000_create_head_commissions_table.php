<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('users', 'commission_percent')) {
            Schema::table('users', function (Blueprint $table) {
                $table->decimal('commission_percent', 5, 2)->default(5.00)->after('mobile');
            });
        }

        Schema::dropIfExists('head_commissions');

        Schema::create('head_commissions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('head_id')->constrained('users')->cascadeOnDelete();
            $table->string('reservation_type', 32);
            $table->unsignedBigInteger('reservation_id');
            $table->unsignedBigInteger('province_id')->nullable();
            $table->unsignedBigInteger('base_amount')->default(0);
            $table->decimal('commission_percent', 5, 2)->default(0);
            $table->unsignedBigInteger('commission_amount')->default(0);
            $table->string('status', 20)->default('pending');
            $table->timestamp('paid_at')->nullable();
            $table->string('note')->nullable();
            $table->timestamps();

            $table->unique(['head_id', 'reservation_type', 'reservation_id'], 'head_comm_unique');
            $table->index(['head_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('head_commissions');
        if (Schema::hasColumn('users', 'commission_percent')) {
            Schema::table('users', function (Blueprint $table) {
                $table->dropColumn('commission_percent');
            });
        }
    }
};
