<?php

namespace App\Filament\Resources\PopularAccommodationResource\Pages;

use App\Filament\Resources\PopularAccommodationResource;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;

class ListPopularAccommodations extends ListRecords
{
    protected static string $resource = PopularAccommodationResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\CreateAction::make(),
        ];
    }
}
