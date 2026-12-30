<?php

namespace App\Filament\Resources\GiftCodeUsageResource\Pages;

use App\Filament\Resources\GiftCodeUsageResource;
use Filament\Resources\Pages\ListRecords;
use Filament\Resources\Components\Tab;
use Illuminate\Database\Eloquent\Builder;

class ListGiftCodeUsages extends ListRecords
{
    protected static string $resource = GiftCodeUsageResource::class;

    public function getTabs(): array
    {
        return [
            'همه' => Tab::make(),
            'امروز' => Tab::make()
                ->modifyQueryUsing(fn (Builder $query) => $query->whereDate('used_at', today())),
            'هفته جاری' => Tab::make()
                ->modifyQueryUsing(fn (Builder $query) => $query->whereBetween('used_at', [
                    now()->startOfWeek(),
                    now()->endOfWeek()
                ])),
            'ماه جاری' => Tab::make()
                ->modifyQueryUsing(fn (Builder $query) => $query->whereMonth('used_at', now()->month)
                    ->whereYear('used_at', now()->year)),
        ];
    }
}
