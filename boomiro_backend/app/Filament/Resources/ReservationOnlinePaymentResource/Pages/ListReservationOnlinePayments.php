<?php

namespace App\Filament\Resources\ReservationOnlinePaymentResource\Pages;

use App\Filament\Resources\ReservationOnlinePaymentResource;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;

class ListReservationOnlinePayments extends ListRecords
{
    protected static string $resource = ReservationOnlinePaymentResource::class;

    protected function getHeaderActions(): array
    {
        return [];
    }
}
