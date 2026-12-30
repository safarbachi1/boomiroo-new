<?php

namespace App\Filament\Resources\AccommodationReservationResource\Pages;

use App\Filament\Resources\AccommodationReservationResource;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;

class ListAccommodationReservations extends ListRecords
{
    protected static string $resource = AccommodationReservationResource::class;

    // protected function getHeaderActions(): array
    // {
    //     return [
    //         Actions\CreateAction::make(),
    //     ];
    // }
}
