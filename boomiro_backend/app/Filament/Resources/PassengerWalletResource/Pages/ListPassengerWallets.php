<?php

namespace App\Filament\Resources\PassengerWalletResource\Pages;

use App\Filament\Resources\PassengerWalletResource;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;
use Filament\Tables\Actions\Action;
use Illuminate\Support\Facades\Gate;

class ListPassengerWallets extends ListRecords
{
    protected static string $resource = PassengerWalletResource::class;

    protected function getTableActions(): array
    {
        return [
            Action::make('createTransaction')
                ->label(__('تراکنش جدید'))
                ->icon('heroicon-o-cash') // یا استفاده از نام آیتم‌های آیکون فیلامنت
                ->visible(fn ($record) => Gate::allows('create walet'))
                ->action(function ($record) {
                    $url = route('create_walet', ['id' => $record->id]);
                    return redirect($url);
                }),
        ];
    }
}
