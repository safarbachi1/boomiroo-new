<?php

namespace App\Listeners;

use App\Events\ReservationCancelled;
use App\Services\NotificationService;

class NotifyProvinceAgentOnReservationCancelled
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(ReservationCancelled $event): void
    {
        $reservation = $event->reservation;
        $provinceId = $this->notificationService->getProvinceFromReservation($reservation);

        if (! $provinceId) {
            return;
        }

        $type = $event->isAccommodationReservation() ? 'اقامتگاه' : 'تور';
        $title = 'رزرو کنسل شد';
        $message = "رزرو {$type} در استان شما کنسل شده است.";

        $this->notificationService->notifyProvinceAgent(
            title: $title,
            message: $message,
            provinceId: $provinceId,
            type: 'warning'
        );
    }
}
