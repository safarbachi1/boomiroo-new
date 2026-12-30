<?php

namespace App\Filament\Exports;

use Spatie\Activitylog\Models\Activity;

class ActivityLogExporter extends ModelExporter
{
    protected static ?string $model = Activity::class;
}


