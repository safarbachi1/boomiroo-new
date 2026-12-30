<?php

namespace App\Observers;

use App\Models\Tour;
use App\Services\ContentAnnouncementService;

class TourAnnouncementObserver
{
    public function __construct(
        private readonly ContentAnnouncementService $announcementService,
    ) {}

    public function created(Tour $tour): void
    {
        $this->announcementService->handleTourCreated($tour);
    }

    public function updated(Tour $tour): void
    {
        if (! $tour->wasChanged(['status', 'title'])) {
            return;
        }

        $this->announcementService->handleTourCreated($tour);
    }
}
