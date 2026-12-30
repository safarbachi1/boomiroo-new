<?php

namespace App\Filament\Resources\TourResource\Pages;

use App\Filament\Resources\TourResource;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;

class ListTours extends ListRecords
{
    protected static string $resource = TourResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\CreateAction::make(),
            Actions\Action::make('go_to_landing')
            ->label('ورود به صفحه تور‌ها')
            ->icon('heroicon-s-globe-alt')
            ->url('https://boomiro.com/tours', shouldOpenInNewTab: true)
            ->extraAttributes([
                'class' => 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md hover:opacity-90 transition-all duration-200 rounded px-4 py-1 text-sm font-semibold',
            ])
            ->tooltip('مشاهده لیست تور‌ها در سایت')
        ];
    }
}
