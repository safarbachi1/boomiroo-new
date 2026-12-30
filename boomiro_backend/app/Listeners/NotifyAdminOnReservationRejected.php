<?php

namespace App\Listeners;

use App\Events\ReservationRejected;
use App\Services\NotificationService;

class NotifyAdminOnReservationRejected
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(ReservationRejected $event): void
    {
        $reservation = $event->reservation;
        $type = $event->isAccommodationReservation() ? 'اقامتگاه' : 'تور';

        $title = 'رزرو رد شد';
        $message = "رزرو {$type} با کد پیگیری {$reservation->tracking_code} رد شده. لطفاً بررسی شود.";

        $this->notificationService->notifyAdmin(
            title: $title,
            message: $message,
            type: 'warning'
        );
    }
}
