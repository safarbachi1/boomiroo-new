<?php

namespace App\Filament\Exports;

use App\Models\Organization\Organization;

class OrganizationExporter extends ModelExporter
{
    protected static ?string $model = Organization::class;
}


