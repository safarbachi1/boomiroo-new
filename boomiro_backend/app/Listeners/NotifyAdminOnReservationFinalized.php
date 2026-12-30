<?php

namespace App\Listeners;

use App\Events\ReservationFinalized;
use App\Services\NotificationService;

class NotifyAdminOnReservationFinalized
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(ReservationFinalized $event): void
    {
        $reservation = $event->reservation;
        $type = $event->isAccommodationReservation() ? 'اقامتگاه' : 'تور';

        $title = 'رزرو نهایی شد';
        $message = "رزرو {$type} با کد پیگیری {$reservation->tracking_code} نهایی شده است.";

        $this->notificationService->notifyAdmin(
            title: $title,
            message: $message,
            type: 'info'
        );
    }
}
