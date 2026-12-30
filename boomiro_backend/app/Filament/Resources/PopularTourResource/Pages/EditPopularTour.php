<?php

namespace App\Filament\Resources\PopularTourResource\Pages;

use App\Filament\Resources\PopularTourResource;
use Filament\Actions;
use Filament\Resources\Pages\EditRecord;

class EditPopularTour extends EditRecord
{
    protected static string $resource = PopularTourResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\DeleteAction::make(),
        ];
    }
}
