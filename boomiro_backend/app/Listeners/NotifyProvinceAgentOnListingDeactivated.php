<?php

namespace App\Listeners;

use App\Events\ListingDeactivated;
use App\Services\NotificationService;

class NotifyProvinceAgentOnListingDeactivated
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(ListingDeactivated $event): void
    {
        $listing = $event->listing;
        $provinceId = $this->notificationService->getProvinceFromListing($listing);

        if (! $provinceId) {
            return;
        }

        $type = $event->isAccommodation() ? 'اقامتگاه' : 'تور';

        $title = 'غیرفعال‌سازی در استان';
        $message = "{$type} در حوزه فعالیت شما غیرفعال شده است.";

        $this->notificationService->notifyProvinceAgent(
            title: $title,
            message: $message,
            provinceId: $provinceId,
            type: 'warning'
        );
    }
}
