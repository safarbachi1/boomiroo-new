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
        Schema::table('chat_messages', function (Blueprint $table) {
            $table->boolean('is_read')->default(false);
            $table->timestamp('read_at')->nullable();

            $table->index('is_read');

        });

    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
    }
};
