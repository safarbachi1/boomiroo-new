<?php

namespace App\Filament\Resources\WaletGroupResource\Pages;

use App\Filament\Resources\WaletGroupResource;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;

class ListWaletGroups extends ListRecords
{
    protected static string $resource = WaletGroupResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\CreateAction::make(),
        ];
    }
}
