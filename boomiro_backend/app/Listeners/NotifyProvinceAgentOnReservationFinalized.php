<?php

namespace App\Listeners;

use App\Events\ReservationFinalized;
use App\Services\NotificationService;

class NotifyProvinceAgentOnReservationFinalized
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(ReservationFinalized $event): void
    {
        $reservation = $event->reservation;
        $provinceId = $this->notificationService->getProvinceFromReservation($reservation);

        if (! $provinceId) {
            return;
        }

        $type = $event->isAccommodationReservation() ? 'اقامتگاه' : 'تور';
        $title = 'رزرو نهایی شد';
        $message = "رزرو {$type} در استان شما نهایی شده است.";

        $this->notificationService->notifyProvinceAgent(
            title: $title,
            message: $message,
            provinceId: $provinceId,
            type: 'info'
        );
    }
}
