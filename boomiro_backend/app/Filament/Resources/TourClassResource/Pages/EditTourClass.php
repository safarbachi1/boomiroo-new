<?php

namespace App\Filament\Resources\TourClassResource\Pages;

use App\Filament\Resources\TourClassResource;
use Filament\Actions;
use Filament\Resources\Pages\EditRecord;

class EditTourClass extends EditRecord
{
    protected static string $resource = TourClassResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\DeleteAction::make(),
        ];
    }
}
