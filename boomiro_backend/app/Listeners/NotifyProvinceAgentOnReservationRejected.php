<?php

namespace App\Listeners;

use App\Events\ReservationRejected;
use App\Services\NotificationService;

class NotifyProvinceAgentOnReservationRejected
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(ReservationRejected $event): void
    {
        $reservation = $event->reservation;
        $provinceId = $this->notificationService->getProvinceFromReservation($reservation);

        if (! $provinceId) {
            return;
        }

        $type = $event->isAccommodationReservation() ? 'اقامتگاه' : 'تور';
        $title = 'رزرو رد شد';
        $message = "رزرو {$type} در استان شما رد شد.";

        $this->notificationService->notifyProvinceAgent(
            title: $title,
            message: $message,
            provinceId: $provinceId,
            type: 'warning'
        );
    }
}
