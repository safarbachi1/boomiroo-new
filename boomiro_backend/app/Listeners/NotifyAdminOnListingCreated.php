<?php

namespace App\Listeners;

use App\Events\ListingCreated;
use App\Services\NotificationService;

class NotifyAdminOnListingCreated
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(ListingCreated $event): void
    {
        $listing = $event->listing;

        $type = $event->isAccommodation() ? 'اقامتگاه' : 'تور';
        $name = $event->isAccommodation() ? $listing->name : $listing->title;

        $title = $event->isAccommodation() ? 'اقامتگاه جدید' : 'تور جدید';
        $message = $event->isAccommodation()
            ? "میزبان جدید ثبت‌نام کرده / اقامتگاه جدیدی با نام «{$name}» ثبت شده. نیاز به بررسی دارد."
            : "برگزارکننده جدید / تور جدیدی با عنوان «{$name}» ثبت شده. نیاز به بررسی دارد.";

        $this->notificationService->notifyAdmin(
            title: $title,
            message: $message,
            type: 'info'
        );
    }
}
