<?php

namespace App\Filament\Resources\InstallmentVerificationResource\Pages;

use App\Filament\Resources\InstallmentVerificationResource;
use Filament\Actions;
use Filament\Resources\Pages\EditRecord;

class EditInstallmentVerification extends EditRecord
{
    protected static string $resource = InstallmentVerificationResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\DeleteAction::make(),
        ];
    }
}
