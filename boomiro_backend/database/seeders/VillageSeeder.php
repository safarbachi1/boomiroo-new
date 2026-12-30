<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Schema;

class VillageSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        if(!Schema::hasTable('village')){
            DB::unprepared(File::get(database_path('sql/village_create.sql')));
        }
        $statements = File::get(database_path('sql/village/village.sql'));
        $statements_array = array_filter(array_map('trim', explode(';', $statements)));

            foreach ($statements_array as $stmt) {
                DB::statement($stmt);
            }
    }
}
