<?php

namespace App\Filament\Exports;

use App\Models\Passenger;
use Filament\Actions\Exports\ExportColumn;

class PassengerExporter extends ModelExporter
{
    protected static ?string $model = Passenger::class;

    public static function getColumns(): array
    {
        $columns = parent::getColumns();

        $columns[] = ExportColumn::make('latitude')
            ->label('عرض جغرافیایی')
            ->state(fn (Passenger $record): ?string => static::resolveLatitude($record));

        $columns[] = ExportColumn::make('longitude')
            ->label('طول جغرافیایی')
            ->state(fn (Passenger $record): ?string => static::resolveLongitude($record));

        $columns[] = ExportColumn::make('province_name')
            ->label('استان')
            ->state(fn (Passenger $record): ?string => $record->province?->name);

        $columns[] = ExportColumn::make('location_name')
            ->label('شهر یا روستا')
            ->state(fn (Passenger $record): ?string => static::resolveLocationName($record));

        return $columns;
    }

    private static function resolveLocationName(Passenger $record): ?string
    {
        if ($record->city_id) {
            return $record->city?->name;
        }

        return $record->province?->name;
    }

    private static function resolveLatitude(Passenger $record): ?string
    {
        if ($record->city_id && $record->city?->latitude) {
            return (string) $record->city->latitude;
        }

        if ($record->province_id && $record->province?->latitude) {
            return (string) $record->province->latitude;
        }

        return null;
    }

    private static function resolveLongitude(Passenger $record): ?string
    {
        if ($record->city_id && $record->city?->longitude) {
            return (string) $record->city->longitude;
        }

        if ($record->province_id && $record->province?->longitude) {
            return (string) $record->province->longitude;
        }

        return null;
    }
}
