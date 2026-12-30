<?php

namespace App\Filament\Resources\HeadCommissionResource\Pages;

use App\Filament\Resources\HeadCommissionResource;
use Filament\Actions;
use Filament\Resources\Pages\EditRecord;

class EditHeadCommission extends EditRecord
{
    protected static string $resource = HeadCommissionResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\DeleteAction::make()->label('حذف'),
        ];
    }
}
