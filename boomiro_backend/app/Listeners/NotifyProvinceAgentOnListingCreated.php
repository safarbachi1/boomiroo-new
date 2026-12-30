<?php

namespace App\Listeners;

use App\Events\ListingCreated;
use App\Services\NotificationService;

class NotifyProvinceAgentOnListingCreated
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(ListingCreated $event): void
    {
        $listing = $event->listing;
        $provinceId = $this->notificationService->getProvinceFromListing($listing);

        if (! $provinceId) {
            return;
        }

        $type = $event->isAccommodation() ? 'اقامتگاه' : 'تور';

        $title = 'میزبان جدید در استان';
        $message = 'میزبان جدیدی در استان شما فعالیت خود را شروع کرده.';

        $this->notificationService->notifyProvinceAgent(
            title: $title,
            message: $message,
            provinceId: $provinceId,
            type: 'info'
        );
    }
}
