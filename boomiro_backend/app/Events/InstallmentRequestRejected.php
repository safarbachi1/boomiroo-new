<?php

namespace App\Events;

use App\Models\AccommodationReservation;
use App\Models\InstallmentRequest;
use App\Models\TourReservation;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class InstallmentRequestRejected
{
    use Dispatchable, SerializesModels;

    public function __construct(
        public InstallmentRequest $installmentRequest,
        public AccommodationReservation|TourReservation $reservation,
        public ?string $reason = null
    ) {}
}
