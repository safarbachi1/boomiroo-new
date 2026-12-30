<?php

namespace App\Filament\Resources\RejectedAccommodationResource\Pages;

use App\Filament\Resources\RejectedAccommodationResource;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;

class ListRejectedAccommodations extends ListRecords
{
    protected static string $resource = RejectedAccommodationResource::class;

    protected function getHeaderActions(): array
    {
        return [
            // Actions\CreateAction::make(),
        ];
    }
}
