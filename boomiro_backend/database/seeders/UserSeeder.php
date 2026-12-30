<?php

namespace Database\Seeders;

use App\Enums\RoleEnum;
use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $user = User::factory()->create([
            'name'   => 'Amir Hossin Hossein zadeh',
            'email'  => 'bommiro@admin1404.com',
            'role'   => UserRole::ADMIN,
            // 'national_code' => 1850458936,
            'status' => true
        ]);
        $user->syncRoles('super_admin');

        User::factory()->create([
            'name'               => 'ایراکد',
            'mobile'             => '09364771340',
            'mobile_verified_at' => now()
        ]);
    }
}
