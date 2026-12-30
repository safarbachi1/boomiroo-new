<?php

namespace App\Filament\Resources\TourClassResource\Pages;

use App\Filament\Resources\TourClassResource;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;

class ListTourClasses extends ListRecords
{
    protected static string $resource = TourClassResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\CreateAction::make(),
        ];
    }
}
