<?php

namespace App\Filament\Exports;

use App\Models\Location\Country;

class CountryExporter extends ModelExporter
{
    protected static ?string $model = Country::class;
}


