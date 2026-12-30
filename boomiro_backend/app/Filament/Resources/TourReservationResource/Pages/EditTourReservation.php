<?php

namespace App\Filament\Resources\TourReservationResource\Pages;

use App\Filament\Resources\TourReservationResource;
use Filament\Actions;
use Filament\Resources\Pages\EditRecord;

class EditTourReservation extends EditRecord
{
    protected static string $resource = TourReservationResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\DeleteAction::make(),
        ];
    }
}
