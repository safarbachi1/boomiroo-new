<?php

namespace App\Filament\Resources\PassengerWalletResource\Pages;

use App\Filament\Resources\PassengerWalletResource;
use Filament\Resources\Pages\EditRecord;
use App\Models\PassengerWalletTransactions;

class EditPassengerWallet extends EditRecord
{
    protected static string $resource = PassengerWalletResource::class;

    protected function handleRecordUpdate(\Illuminate\Database\Eloquent\Model $record, array $data): \Illuminate\Database\Eloquent\Model
    {
        $beforeWalletAmount = $record->wallet_amount ?? 0;

        // محاسبه مقدار جدید
        $afterWalletAmount = $data['type'] == 1
            ? $beforeWalletAmount + $data['amount']
            : $beforeWalletAmount - $data['amount'];

        // ثبت تراکنش
        PassengerWalletTransactions::create([
            'passenger_id' => $record->id,
            'type' => $data['type'],
            'amount' => $data['amount'],
            'description' => $data['description'],
            'section' => 4,
            'before_wallet' => $beforeWalletAmount,
            'after_wallet' => $afterWalletAmount,
        ]);

        // بروزرسانی موجودی
        $record->wallet_amount = $afterWalletAmount;

        unset($data['type'], $data['amount'], $data['description']);
        $record->fill($data);
        $record->save();

        return $record;
    }

    protected function getRedirectUrl(): string
    {
        return $this->getResource()::getUrl('index');
    }
}
