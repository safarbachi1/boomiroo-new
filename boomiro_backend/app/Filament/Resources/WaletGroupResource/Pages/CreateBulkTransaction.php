<?php

namespace App\Filament\Resources\WaletGroupResource\Pages;

use App\Filament\Resources\GroupTransactionResource;
use App\Filament\Resources\WaletGroupResource;
use Filament\Resources\Pages\CreateRecord;
use Illuminate\Support\Facades\DB;
use App\Models\Passenger;
use App\Models\PassengerWalletTransactions;
use Filament\Facades\Filament;
use Illuminate\Database\Eloquent\Model;

class CreateBulkTransaction extends CreateRecord
{
    protected static string $resource = WaletGroupResource::class;
    protected function getRedirectUrl(): string
    {
        return $this->getResource()::getUrl('index');
    }

    protected function handleRecordCreation(array $data): Model
    {
        // مثال
        $record = new ($this->getModel())($data);
        $passengerIds = $data['passengers'];
        foreach ($passengerIds as $passengerId) {
            $passenger = Passenger::find($passengerId);
            $beforeWalletAmount = $passenger->wallet_amount ?? 0;
        
            $amount = $data['amount'];
            $afterWalletAmount = $data['type'] == 1
                ? $beforeWalletAmount + $amount
                : $beforeWalletAmount - $amount;
        
            // ذخیره تراکنش
            PassengerWalletTransactions::create([
                'passenger_id' => $passenger->id,
                'type' => $data['type'],
                'amount' => $amount,
                'description' => $data['description'],
                'section' => 3,
                'before_wallet' => $beforeWalletAmount,
                'after_wallet' => $afterWalletAmount,
            ]);
        
            // بروزرسانی موجودی
            $passenger->wallet_amount = $afterWalletAmount;
            $passenger->save();
        }
        
        //  این مقادیر پایین ثابت هستند و تغییر نمی کنند
        if (
            static::getResource()::isScopedToTenant() &&
            ($tenant = Filament::getTenant())
        ) {
            return $this->associateRecordWithTenant($record, $tenant);
        }

        return $record;
    }
}
