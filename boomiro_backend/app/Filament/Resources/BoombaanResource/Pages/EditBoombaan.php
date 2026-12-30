<?php

namespace App\Filament\Resources\BoombaanResource\Pages;

use App\Filament\Resources\BoombaanResource;
use Filament\Actions;
use Filament\Resources\Pages\EditRecord;

class EditBoombaan extends EditRecord
{
    protected static string $resource = BoombaanResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\DeleteAction::make(),
        ];
    }
}
