<?php

namespace App\Filament\Resources\WaletGroupResource\Pages;

use App\Filament\Resources\WaletGroupResource;
use Filament\Actions;
use Filament\Resources\Pages\EditRecord;

class EditWaletGroup extends EditRecord
{
    protected static string $resource = WaletGroupResource::class;
    protected function getRedirectUrl(): string
    {
        return $this->getResource()::getUrl('index');
    }

}
