<?php

namespace App\Filament\Resources\GiftCodeResource\Pages;

use App\Filament\Resources\GiftCodeResource;
use App\Models\GiftCode;
use Filament\Resources\Pages\CreateRecord;
use Filament\Actions\Action;

class CreateGiftCode extends CreateRecord
{
    protected static string $resource = GiftCodeResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Action::make('generate_code')
                ->label('تولید کد خودکار')
                ->icon('heroicon-o-sparkles')
                ->color('success')
                ->action(function () {
                    $this->form->fill([
                        'code' => GiftCode::generateUniqueCode()
                    ]);
                }),
        ];
    }

    protected function mutateFormDataBeforeCreate(array $data): array
    {
        // اگر کد خالی است، کد خودکار تولید کن
        if (empty($data['code'])) {
            $data['code'] = GiftCode::generateUniqueCode();
        }

        // تنظیم ایجادکننده
        $data['created_by'] = auth()->id();

        return $data;
    }

    protected function getRedirectUrl(): string
    {
        return $this->getResource()::getUrl('index');
    }
}
