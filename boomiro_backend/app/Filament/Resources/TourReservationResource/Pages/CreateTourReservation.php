<?php

namespace App\Filament\Resources\TourReservationResource\Pages;

use App\Filament\Resources\TourReservationResource;
use Filament\Actions;
use Filament\Resources\Pages\CreateRecord;

class CreateTourReservation extends CreateRecord
{
    protected static string $resource = TourReservationResource::class;

    public function mount(): void
    {
        parent::mount();

        // اگر tour_id از query string آمده باشد، آن را به فرم اضافه می‌کنیم
        if (request()->has('tour_id')) {
            $this->form->fill([
                'tour_id' => request()->get('tour_id'),
            ]);
        }
    }
}
