<?php

namespace App\Filament\Resources\BankTypeResource\Pages;

use App\Filament\Resources\BankTypeResource;
use Filament\Actions;
use Filament\Resources\Pages\EditRecord;

class EditBankType extends EditRecord
{
    protected static string $resource = BankTypeResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\DeleteAction::make(),
        ];
    }
}
