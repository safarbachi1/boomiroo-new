<?php

namespace App\Events;

use App\Models\AccommodationReservation;
use App\Models\TourReservation;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class DocumentsApproved
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(
        public AccommodationReservation|TourReservation $reservation,
        public array $approvedDocuments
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