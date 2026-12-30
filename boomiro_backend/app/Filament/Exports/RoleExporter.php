<?php

namespace App\Filament\Exports;

use Spatie\Permission\Models\Role;

class RoleExporter extends ModelExporter
{
    protected static ?string $model = Role::class;
}


