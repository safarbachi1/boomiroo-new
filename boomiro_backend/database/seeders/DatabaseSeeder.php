<?php

namespace Database\Seeders;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;

// use Illuminate\Database\Console\Seeds\WithoutModelEvents;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        Model::unguard();

        $this->call([
            // SettingSeeder::class,
            // ShieldSeeder::class,
            // UserSeeder::class,
            // OrganizationSeeder::class,
            // ProvinceSeeder::class,
            // PositionSeeder::class,
            VillageSeeder::class
        ]);

        // Artisan::call('shield:generate', ['--all' => true, '--panel' => 'admin']);
    }
}
