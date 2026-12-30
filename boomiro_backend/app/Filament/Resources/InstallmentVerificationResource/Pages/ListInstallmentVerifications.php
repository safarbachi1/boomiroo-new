<?php

namespace App\Filament\Resources\InstallmentVerificationResource\Pages;

use App\Filament\Resources\InstallmentVerificationResource;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;

class ListInstallmentVerifications extends ListRecords
{
    protected static string $resource = InstallmentVerificationResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\CreateAction::make(),
        ];
    }
}
