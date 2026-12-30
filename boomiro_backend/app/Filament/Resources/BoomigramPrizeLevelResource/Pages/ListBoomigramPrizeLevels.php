<?php

namespace App\Filament\Resources\BoomigramPrizeLevelResource\Pages;

use App\Filament\Resources\BoomigramPrizeLevelResource;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;

class ListBoomigramPrizeLevels extends ListRecords
{
    protected static string $resource = BoomigramPrizeLevelResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\Action::make('go_to_landing')
            ->label('ورود به صفحه بومیگرام')
            ->icon('heroicon-s-globe-alt')
            ->url('http://boomiro.com/boomigram', shouldOpenInNewTab: true)
            ->extraAttributes([
                'class' => 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md hover:opacity-90 transition-all duration-200 rounded px-4 py-1 text-sm font-semibold',
            ])
            ->tooltip('مشاهده بومیگرام در سایت')
        ];
    }
}
