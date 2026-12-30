<?php

namespace App\Listeners;

use App\Events\ReservationDateChanged;
use App\Services\NotificationService;

class NotifyAdminOnReservationDateChanged
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(ReservationDateChanged $event): void
    {
        $reservation = $event->reservation;
        $type = $event->isAccommodationReservation() ? 'اقامتگاه' : 'تور';

        $title = 'تغییر تاریخ رزرو';
        $message = "تاریخ رزرو {$type} با کد پیگیری {$reservation->tracking_code} تغییر کرده است.";

        $this->notificationService->notifyAdmin(
            title: $title,
            message: $message,
            type: 'info'
        );
    }
}
