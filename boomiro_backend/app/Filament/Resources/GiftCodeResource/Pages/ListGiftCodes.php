<?php

namespace App\Filament\Resources\GiftCodeResource\Pages;

use App\Filament\Resources\GiftCodeResource;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;
use Filament\Resources\Components\Tab;
use Illuminate\Database\Eloquent\Builder;

class ListGiftCodes extends ListRecords
{
    protected static string $resource = GiftCodeResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\CreateAction::make()
                ->label('ایجاد کد هدیه جدید')
                ->icon('heroicon-o-plus'),
        ];
    }

    public function getTabs(): array
    {
        return [
            'همه' => Tab::make(),
            'فعال' => Tab::make()
                ->modifyQueryUsing(fn (Builder $query) => $query->where('is_active', true)),
            'غیرفعال' => Tab::make()
                ->modifyQueryUsing(fn (Builder $query) => $query->where('is_active', false)),
            'منقضی شده' => Tab::make()
                ->modifyQueryUsing(fn (Builder $query) => $query->where('expires_at', '<', now())),
            'تمام شده' => Tab::make()
                ->modifyQueryUsing(fn (Builder $query) => $query->whereRaw('used_count >= max_uses')),
        ];
    }
}
