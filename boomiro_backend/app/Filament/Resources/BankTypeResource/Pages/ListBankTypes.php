<?php

namespace App\Filament\Resources\BankTypeResource\Pages;

use App\Filament\Resources\BankTypeResource;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;

class ListBankTypes extends ListRecords
{
    protected static string $resource = BankTypeResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\CreateAction::make(),
        ];
    }
}
