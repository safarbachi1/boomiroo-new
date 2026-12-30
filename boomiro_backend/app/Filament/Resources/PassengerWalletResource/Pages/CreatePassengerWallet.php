<?php

namespace App\Filament\Resources\PassengerWalletResource\Pages;

use App\Filament\Resources\PassengerWalletResource;
use Filament\Actions;
use Filament\Resources\Pages\CreateRecord;

class CreatePassengerWallet extends CreateRecord
{
    protected static string $resource = PassengerWalletResource::class;
    protected function getRedirectUrl(): string
    {
        return $this->getResource()::getUrl('index');
    }
}
