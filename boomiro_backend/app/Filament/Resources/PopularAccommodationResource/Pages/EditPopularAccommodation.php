<?php

namespace App\Filament\Resources\PopularAccommodationResource\Pages;

use App\Filament\Resources\PopularAccommodationResource;
use Filament\Actions;
use Filament\Resources\Pages\EditRecord;

class EditPopularAccommodation extends EditRecord
{
    protected static string $resource = PopularAccommodationResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\DeleteAction::make(),
        ];
    }
}
