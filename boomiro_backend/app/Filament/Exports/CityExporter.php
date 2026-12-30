<?php

namespace App\Filament\Exports;

use App\Models\Location\City;

class CityExporter extends ModelExporter
{
    protected static ?string $model = City::class;
}


