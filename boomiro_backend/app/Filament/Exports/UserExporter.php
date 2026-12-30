<?php

namespace App\Filament\Exports;

use App\Models\User;

class UserExporter extends ModelExporter
{
    protected static ?string $model = User::class;
}


