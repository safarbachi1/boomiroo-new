<?php

namespace App\Events;

use App\Models\AccommodationReservation;
use App\Models\InstallmentRequest;
use App\Models\TourReservation;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class InstallmentRequestSubmitted
{
    use Dispatchable, SerializesModels;

    public function __construct(
        public InstallmentRequest $installmentRequest,
        public AccommodationReservation|TourReservation $reservation
    ) {}
}
