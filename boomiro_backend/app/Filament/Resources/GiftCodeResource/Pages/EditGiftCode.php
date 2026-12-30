<?php

namespace App\Filament\Resources\GiftCodeResource\Pages;

use App\Filament\Resources\GiftCodeResource;
use App\Models\GiftCode;
use Filament\Actions;
use Filament\Resources\Pages\EditRecord;
use Filament\Actions\Action;

class EditGiftCode extends EditRecord
{
    protected static string $resource = GiftCodeResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Action::make('generate_code')
                ->label('تولید کد جدید')
                ->icon('heroicon-o-sparkles')
                ->color('success')
                ->action(function () {
                    $this->form->fill([
                        'code' => GiftCode::generateUniqueCode()
                    ]);
                })
                ->requiresConfirmation()
                ->modalHeading('تولید کد جدید')
                ->modalDescription('آیا مطمئن هستید که می‌خواهید کد جدید تولید کنید؟ کد قبلی غیرقابل استفاده خواهد شد.')
                ->modalSubmitActionLabel('تولید کد جدید'),

            Actions\DeleteAction::make(),
        ];
    }

    protected function getRedirectUrl(): string
    {
        return $this->getResource()::getUrl('index');
    }
}
