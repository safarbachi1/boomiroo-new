<?php

namespace App\Filament\Filters;

use Filament\Tables\Filters\Filter;
use Filament\Forms;
use Illuminate\Database\Eloquent\Builder;

class BetweenDateFilter
{
    public static function make(string $field, string $label): Filter
    {
        return Filter::make($field)
            ->label($label)
            ->form([
                Forms\Components\DatePicker::make("{$field}_from")
                    ->label("{$label} از تاریخ")
                    ->default(null) 
                    ->jalali(),

                Forms\Components\DatePicker::make("{$field}_until")
                    ->label("{$label} تا تاریخ")
                    ->default(null) 
                    ->jalali(),
            ])
            ->query(function (Builder $query, array $data) use ($field): Builder {

                $from = $data["{$field}_from"] ?? null;
                $until = $data["{$field}_until"] ?? null;

                // اگر هیچ تاریخی انتخاب نشده بود، هیچ فیلتری اعمال نکن
                if (!filled($from) && !filled($until)) {
                    return $query;
                }

                return $query
                    ->when(
                        filled($from),
                        fn ($q) => $q->whereDate($field, '>=', $from)
                    )
                    ->when(
                        filled($until),
                        fn ($q) => $q->whereDate($field, '<=', $until)
                    );
            });
    }
}
