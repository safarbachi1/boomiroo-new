<?php

namespace Database\Seeders;

use App\Models\TeamMember;
use Illuminate\Database\Seeder;

class TeamMemberSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $teamMembers = [
            [
                'first_name' => 'محمد',
                'last_name' => 'رضایی',
                'position' => 'مدیر عامل',
                'order' => 1,
                'is_active' => true,
            ],
            [
                'first_name' => 'فاطمه',
                'last_name' => 'احمدی',
                'position' => 'مدیر فنی',
                'order' => 2,
                'is_active' => true,
            ],
            [
                'first_name' => 'علی',
                'last_name' => 'کریمی',
                'position' => 'مدیر بازاریابی',
                'order' => 3,
                'is_active' => true,
            ],
            [
                'first_name' => 'زهرا',
                'last_name' => 'محمدی',
                'position' => 'مدیر محتوا',
                'order' => 4,
                'is_active' => true,
            ],
            [
                'first_name' => 'حسین',
                'last_name' => 'نوری',
                'position' => 'توسعه‌دهنده',
                'order' => 5,
                'is_active' => true,
            ],
            [
                'first_name' => 'مریم',
                'last_name' => 'حسینی',
                'position' => 'طراح رابط کاربری',
                'order' => 6,
                'is_active' => true,
            ],
        ];

        foreach ($teamMembers as $member) {
            TeamMember::create($member);
        }
    }
}
