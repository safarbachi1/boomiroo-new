<?php

namespace Database\Seeders;

use App\Models\Organization\Organization;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class OrganizationSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        Organization::query()->create([
            'name'      => config('app.name'),
            'slug'      => str(config('app.name'))->slug()->append(Str::random(5))->value(),
            'copyright' => 'تمامی حقوق برای شرکت ایزدهور آریا محفوظ است.'
        ]);
    }
}
