<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up()
    {
        $tables = DB::select('SHOW TABLES');
        $dbName = DB::getDatabaseName();
        $key    = "Tables_in_{$dbName}";

        // فهرست جداول سیستمی Laravel و Filament که نباید تغییر کنند
        $systemTables = [
            'migrations',
            'password_resets',
            'failed_jobs',
            'personal_access_tokens',
            'users',
            'password_reset_tokens',
            'settings',
            'jobs',
            'job_batches',
            'role_user',
            'roles',
            'permissions',
            'organizations',
            'organization_user',
            'profiles',
            'positions',
            'organizational_structures',
            'user_organizational_information',
            'model_has_roles',
            'model_has_permissions',
            'role_has_permissions',
            'activity_log',
            'audit_logs',
            'cache',
            'cache_locks',
            'sessions',
        ];

        foreach ($tables as $tableObj) {
            $tableName = $tableObj->$key;

            if (in_array($tableName, $systemTables)) {
                continue;
            }

            // بررسی ستون‌ها
            $hasCreatedBy = Schema::hasColumn($tableName, 'created_by');
            $hasUpdatedBy = Schema::hasColumn($tableName, 'updated_by');
            $hasDeletedBy = Schema::hasColumn($tableName, 'deleted_by');

            if (! $hasCreatedBy || ! $hasUpdatedBy || ! $hasDeletedBy) {
                Schema::table($tableName, function (Blueprint $table) use ($tableName, $hasCreatedBy, $hasUpdatedBy, $hasDeletedBy) {
                    if (! $hasCreatedBy) {
                        $createdForeignKeyName = substr($tableName, 0, 20) . '_' . substr('created_by', 0, 10) . '_' . substr(md5($tableName . 'created_by'), 0, 6) . '_fk';
                        $table->unsignedBigInteger('created_by')->nullable();
                        $table->foreign('created_by', $createdForeignKeyName)->references('id')->on('users')->cascadeOnUpdate()->nullOnDelete();
                    }
                    if (! $hasUpdatedBy) {
                        $updatedForeignKeyName = substr($tableName, 0, 20) . '_' . substr('updated_by', 0, 10) . '_' . substr(md5($tableName . 'updated_by'), 0, 6) . '_fk';
                        $table->unsignedBigInteger('updated_by')->nullable();
                        $table->foreign('updated_by', $updatedForeignKeyName)->references('id')->on('users')->cascadeOnUpdate()->nullOnDelete();
                    }
                    if (! $hasDeletedBy) {
                        $deletedForeignKeyName = substr($tableName, 0, 20) . '_' . substr('deleted_by', 0, 10) . '_' . substr(md5($tableName . 'deleted_by'), 0, 6) . '_fk';
                        $table->unsignedBigInteger('deleted_by')->nullable();
                        $table->foreign('deleted_by', $deletedForeignKeyName)->references('id')->on('users')->cascadeOnUpdate()->nullOnDelete();
                    }
                });
            }
        }
    }

    public function down()
    {
        $tables = DB::select('SHOW TABLES');
        $dbName = DB::getDatabaseName();
        $key    = "Tables_in_{$dbName}";

        foreach ($tables as $tableObj) {
            $tableName = $tableObj->$key;

            foreach (['created_by', 'updated_by', 'deleted_by'] as $column) {
                if (Schema::hasColumn($tableName, $column)) {
                    Schema::table($tableName, function (Blueprint $table) use ($column) {
                        try {
                            $table->dropForeign([$column]);
                        } catch (\Throwable $e) {
                            // نادیده گرفتن در صورت نبود کلید خارجی
                        }

                        $table->dropColumn($column);
                    });
                }
            }
        }
    }
};
