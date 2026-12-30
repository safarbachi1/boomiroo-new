<?php

namespace App\Filament\Resources\WaletGroupResource\Pages;

use App\Filament\Resources\WaletGroupResource;
use App\Models\Passenger;
use App\Models\PassengerWalletTransactions;
use Filament\Actions;
use Filament\Resources\Pages\CreateRecord;

class CreateWaletGroup extends CreateRecord
{
    protected static string $resource = WaletGroupResource::class;
    protected function getRedirectUrl(): string
    {
        return $this->getResource()::getUrl('index');
    }
    /* protected function mutateFormDataBeforeSave(array $data): array
    {
        // گرفتن کاربران انتخاب شده
        /* $passengerIds = $data['passengers'] ?? [];
        $amount = $data['amount'] ?? 0;
        $type = $data['type'] ?? 1; // مقدار پیش‌فرض
        $description = $data['description'] ?? '';

        foreach ($passengerIds as $passengerId) {
            $passenger = Passenger::find($passengerId);

            if ($passenger) {
                $beforeWallet = $passenger->wallet_amount;

                // ذخیره تراکنش
                PassengerWalletTransactions::create([
                    'passenger_id' => $passenger->id,
                    'type' => $type,
                    'amount' => $amount,
                    'description' => $description,
                    'section' => 8, // یا مقدار مناسب دیگر
                    'before_wallet' => $beforeWallet, // موجودی قبل از تراکنش
                    'after_wallet' => $type == 1
                        ? $beforeWallet + $amount
                        : $beforeWallet - $amount, // موجودی بعد از تراکنش
                ]);

                // بروزرسانی موجودی کیف پول کاربر
                if ($type == 1) {
                    $passenger->wallet_amount += $amount;
                } else if ($type == 2) {
                    $passenger->wallet_amount -= $amount;
                }
                $passenger->save();
            }
        }

        return $data; */
    // }
}
