<?php

namespace App\Filament\Resources\BoomigramVideoResource\Pages;

use App\Filament\Resources\BoomigramVideoResource;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;

class ListBoomigramVideos extends ListRecords
{
    protected static string $resource = BoomigramVideoResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\CreateAction::make(),
        ];
    }
}
