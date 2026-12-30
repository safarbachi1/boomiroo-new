<?php

namespace App\Observers;

use App\Models\Accommodation;
use App\Services\ContentAnnouncementService;

class AccommodationAnnouncementObserver
{
    public function __construct(
        private readonly ContentAnnouncementService $announcementService,
    ) {}

    public function created(Accommodation $accommodation): void
    {
        $this->announcementService->handleAccommodationPublished($accommodation);
    }

    public function updated(Accommodation $accommodation): void
    {
        if (! $accommodation->wasChanged(['status', 'status_step', 'province_id'])) {
            return;
        }

        $this->announcementService->handleAccommodationPublished($accommodation);
    }
}
