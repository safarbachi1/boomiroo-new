<?php

namespace App\Listeners;

use App\Events\ListingCreated;
use App\Services\NotificationService;

class NotifyBoombaanOnListingCreated
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(ListingCreated $event): void
    {
        $listing = $event->listing;
        
        if ($event->isAccommodation()) {
            $boombaan = $listing->boombaan;
            $type = 'اقامتگاه';
            $name = $listing->name;
        } else {
            $boombaan = $listing->tourLeader;
            $type = 'تور';
            $name = $listing->title;
        }

        if (!$boombaan || (!$boombaan->isBoombaan() && !$boombaan->isTourLeader())) {
            return;
        }

        $title = 'ثبت آگهی جدید';
        $message = "{$type} {$name} شما با موفقیت ثبت شد و در انتظار بررسی است.";

        $this->notificationService->notifyBoombaanTourLeader(
            passenger: $boombaan,
            title: $title,
            message: $message,
            alertable: $listing,
            smsTokens: [
                'type' => $type,
                'name' => $name
            ]
        );
    }
}