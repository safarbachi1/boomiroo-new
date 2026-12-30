<?php

namespace App\Filament\Resources\PassengerWalletTransactionsResource\Pages;

use App\Filament\Resources\PassengerWalletTransactionsResource;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;

class ListPassengerWalletTransactions extends ListRecords
{
    protected static string $resource = PassengerWalletTransactionsResource::class;

    protected function getHeaderActions(): array
    {
        return [
        ];
    }
}
