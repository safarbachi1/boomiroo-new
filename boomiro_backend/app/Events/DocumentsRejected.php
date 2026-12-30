<?php

namespace App\Events;

use App\Models\AccommodationReservation;
use App\Models\TourReservation;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class DocumentsRejected
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(
        public AccommodationReservation|TourReservation $reservation,
        public array $rejectedDocuments,
        public ?string $reason = null
    ) {}

    public function isAccommodationReservation(): bool
    {
        return $this->reservation instanceof AccommodationReservation;
    }

    public function isTourReservation(): bool
    {
        return $this->reservation instanceof TourReservation;
    }
}