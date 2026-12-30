<?php

namespace App\Filament\Resources\PublishedAccommodationResource\Pages;

use App\Filament\Resources\PublishedAccommodationResource;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;

class ListPublishedAccommodations extends ListRecords
{
    protected static string $resource = PublishedAccommodationResource::class;

    protected function getHeaderActions(): array
    {
        return [
            // Actions\CreateAction::make(),
        ];
    }
}
