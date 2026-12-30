<?php

namespace App\Filament\Resources\AccommodationReservationResource\Pages;

use App\Filament\Resources\AccommodationReservationResource;
use Carbon\Carbon;
use Filament\Actions;
use Filament\Resources\Pages\EditRecord;
use Illuminate\Database\Eloquent\Model;

class EditAccommodationReservation extends EditRecord
{
    protected static string $resource = AccommodationReservationResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\DeleteAction::make(),
        ];
    }

    protected function handleRecordUpdate(Model $record, array $data): Model
    {
        $oldCheckin = $record->checkin ? Carbon::parse($record->checkin) : null;
        $oldCheckout = $record->checkout ? Carbon::parse($record->checkout) : null;

        $record->update($data);

        $newCheckin = isset($data['checkin']) ? Carbon::parse($data['checkin']) : $oldCheckin;
        $newCheckout = isset($data['checkout']) ? Carbon::parse($data['checkout']) : $oldCheckout;

        if ($oldCheckin && $newCheckin && $oldCheckin->ne($newCheckin)) {
            \App\Events\ReservationDateChanged::dispatch($record, $oldCheckin, $newCheckin);
        }
        if ($oldCheckout && $newCheckout && $oldCheckout->ne($newCheckout)) {
            \App\Events\ReservationDateChanged::dispatch($record, $oldCheckout, $newCheckout);
        }

        return $record;
    }
}
