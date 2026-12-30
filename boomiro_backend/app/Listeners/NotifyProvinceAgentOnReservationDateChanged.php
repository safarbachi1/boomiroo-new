<?php

namespace App\Listeners;

use App\Events\ReservationDateChanged;
use App\Services\NotificationService;

class NotifyProvinceAgentOnReservationDateChanged
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(ReservationDateChanged $event): void
    {
        $reservation = $event->reservation;
        $provinceId = $this->notificationService->getProvinceFromReservation($reservation);

        if (! $provinceId) {
            return;
        }

        $type = $event->isAccommodationReservation() ? 'اقامتگاه' : 'تور';
        $title = 'تغییر تاریخ رزرو';
        $message = "تاریخ رزرو {$type} در استان شما تغییر کرده است.";

        $this->notificationService->notifyProvinceAgent(
            title: $title,
            message: $message,
            provinceId: $provinceId,
            type: 'info'
        );
    }
}
