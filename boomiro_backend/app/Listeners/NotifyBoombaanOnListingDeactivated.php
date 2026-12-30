<?php

namespace App\Listeners;

use App\Events\ListingDeactivated;
use App\Services\NotificationService;

class NotifyBoombaanOnListingDeactivated
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(ListingDeactivated $event): void
    {
        $listing = $event->listing;
        $boombaan = null;

        if ($event->isAccommodation()) {
            $boombaan = $listing->boombaan;
        } else {
            $boombaan = $listing->tourLeader;
        }

        if (! $boombaan) {
            return;
        }

        $type = $event->isAccommodation() ? 'اقامتگاه' : 'تور';
        $name = $event->isAccommodation() ? $listing->name : $listing->title;
        $title = 'غیرفعال‌سازی';
        $message = "{$type} «{$name}» شما به دلایل فنی یا محتوایی غیرفعال شد. لطفاً بررسی نمایید.";

        $this->notificationService->notifyBoombaanTourLeader(
            passenger: $boombaan,
            title: $title,
            message: $message,
            alertable: $listing,
            smsTokens: []
        );
    }
}
