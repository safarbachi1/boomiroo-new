<?php

namespace App\Filament\Resources\AccommodationResource\Pages;

use App\Filament\Resources\AccommodationResource;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;

class ListAccommodations extends ListRecords
{
    protected static string $resource = AccommodationResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\CreateAction::make(),
            Actions\Action::make('go_to_landing')
            ->label('ورود به صفحه اقامتگاه‌ها')
            ->icon('heroicon-s-globe-alt')
            ->url('https://boomiro.com/accommodations', shouldOpenInNewTab: true)
            ->extraAttributes([
                'class' => 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md hover:opacity-90 transition-all duration-200 rounded px-4 py-1 text-sm font-semibold',
            ])
            ->tooltip('مشاهده لیست اقامتگاه‌ها در سایت')
        ];
    }
}
