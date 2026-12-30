<?php

namespace App\Filament\Resources\PassengerWalletTransactionsResource\Pages;

use App\Filament\Resources\PassengerWalletTransactionsResource;
use Filament\Actions;
use Filament\Resources\Pages\EditRecord;

class EditPassengerWalletTransactions extends EditRecord
{
    protected static string $resource = PassengerWalletTransactionsResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\DeleteAction::make(),
        ];
    }
    protected function getRedirectUrl(): string
    {
        return $this->getResource()::getUrl('index');
    }
}
