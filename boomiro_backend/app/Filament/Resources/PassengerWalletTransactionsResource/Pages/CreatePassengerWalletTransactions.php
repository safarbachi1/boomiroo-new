<?php

namespace App\Filament\Resources\PassengerWalletTransactionsResource\Pages;

use App\Filament\Resources\PassengerWalletTransactionsResource;
use Filament\Actions;
use Filament\Resources\Pages\CreateRecord;

class CreatePassengerWalletTransactions extends CreateRecord
{
    protected static string $resource = PassengerWalletTransactionsResource::class;
    protected function getRedirectUrl(): string
    {
        return $this->getResource()::getUrl('index');
    }
}
