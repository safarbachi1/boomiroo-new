<?php

namespace App\Listeners;

use App\Events\ReservationCreated;
use App\Services\NotificationService;

class NotifyAdminOnReservationCreated
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(ReservationCreated $event): void
    {
        $reservation = $event->reservation;
        $type = $event->isAccommodationReservation() ? 'اقامتگاه' : 'تور';

        $title = 'رزرو جدید';
        $message = "درخواست رزرو جدیدی برای {$type} ثبت شده. بررسی نمایید.";

        $this->notificationService->notifyAdmin(
            title: $title,
            message: $message,
            type: 'info'
        );
    }
}