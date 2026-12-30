<?php

namespace App\Filament\Resources\PopularTourResource\Pages;

use App\Filament\Resources\PopularTourResource;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;

class ListPopularTours extends ListRecords
{
    protected static string $resource = PopularTourResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\CreateAction::make(),
        ];
    }
}
