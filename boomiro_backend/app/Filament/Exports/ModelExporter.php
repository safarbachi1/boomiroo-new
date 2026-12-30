<?php

namespace App\Filament\Exports;

use Filament\Actions\Exports\ExportColumn;
use Filament\Actions\Exports\Exporter;
use Filament\Actions\Exports\Models\Export;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

abstract class ModelExporter extends Exporter
{
    /**
     * @var array<int, string>
     */
    protected static array $columns = [];

    /**
     * @return array<ExportColumn>
     */
    public static function getColumns(): array
    {
        return collect(static::resolveColumnNames())
            ->map(fn (string $column): ExportColumn => ExportColumn::make($column)
                ->label(static::formatColumnLabel($column)))
            ->values()
            ->all();
    }

    public static function getCompletedNotificationBody(Export $export): string
    {
        $successfulRows = number_format($export->successful_rows);
        $failedRows = number_format($export->getFailedRowsCount());

        if ($export->getFailedRowsCount() === 0) {
            return "فرآیند خروجی با موفقیت برای {$successfulRows} رکورد تکمیل شد.";
        }

        return "فرآیند خروجی برای {$successfulRows} رکورد با موفقیت انجام شد و {$failedRows} رکورد با خطا مواجه شد.";
    }

    /**
     * @return array<int, string>
     */
    protected static function resolveColumnNames(): array
    {
        if (filled(static::$columns)) {
            return array_values(static::$columns);
        }

        /** @var Model $model */
        $model = app(static::getModel());

        $columns = $model->getFillable();

        if (blank($columns)) {
            $schema = Schema::connection($model->getConnectionName());
            $columns = $schema->getColumnListing($model->getTable());
        }

        $hidden = method_exists($model, 'getHidden') ? $model->getHidden() : [];

        $columns = array_values(array_unique(array_diff($columns, [...$hidden, ...static::restrictedColumns()])));

        return array_values(array_filter($columns));
    }

    /**
     * @return array<int, string>
     */
    protected static function restrictedColumns(): array
    {
        return [
            'password',
            'remember_token',
            'two_factor_secret',
            'two_factor_recovery_codes',
        ];
    }

    protected static function formatColumnLabel(string $column): string
    {
        $column = Str::of($column)->replace('.', ' ');

        return (string) Str::headline($column->value());
    }
}

