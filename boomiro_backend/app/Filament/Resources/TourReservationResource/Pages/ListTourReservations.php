<?php

namespace App\Filament\Resources\TourReservationResource\Pages;

use App\Filament\Resources\TourReservationResource;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;

class ListTourReservations extends ListRecords
{
    protected static string $resource = TourReservationResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\CreateAction::make(),
        ];
    }
}
