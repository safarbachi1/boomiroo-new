<?php

namespace App\Filament\Resources\HeadResource\Pages;

use App\Filament\Resources\HeadResource;
use Filament\Actions;
use Filament\Resources\Pages\EditRecord;

class EditHead extends EditRecord
{
    protected static string $resource = HeadResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\DeleteAction::make(),
        ];
    }
}
