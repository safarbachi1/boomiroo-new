<?php

namespace App\Events;

use App\Models\Accommodation;
use App\Models\Tour;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class ListingDeactivated
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(
        public Accommodation|Tour $listing,
        public ?string $reason = null
    ) {}

    public function isAccommodation(): bool
    {
        return $this->listing instanceof Accommodation;
    }

    public function isTour(): bool
    {
        return $this->listing instanceof Tour;
    }
}