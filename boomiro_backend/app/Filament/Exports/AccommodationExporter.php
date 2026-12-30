<?php

namespace App\Filament\Exports;

use App\Models\Accommodation;
use Filament\Actions\Exports\ExportColumn;

class AccommodationExporter extends ModelExporter
{
    protected static ?string $model = Accommodation::class;

    public static function getColumns(): array
    {
        $columns = parent::getColumns();

        $columns[] = ExportColumn::make('boombaan_name')
            ->label('بومبان')
            ->state(fn (Accommodation $record): ?string => $record->boombaan?->full_name);

        return $columns;
    }
}
