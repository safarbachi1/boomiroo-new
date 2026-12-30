<?php

namespace App\Listeners;

use App\Events\ReservationFinalized;
use App\Services\NotificationService;

class NotifyBoombaanOnReservationFinalized
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(ReservationFinalized $event): void
    {
        $reservation = $event->reservation;
        $boombaan = null;

        if ($event->isAccommodationReservation()) {
            $boombaan = $reservation->accommodation?->boombaan;
        } else {
            $boombaan = $reservation->tour?->tourLeader;
        }

        if (! $boombaan) {
            return;
        }

        $type = $event->isAccommodationReservation() ? 'اقامتگاه' : 'تور';
        $title = 'رزرو نهایی شد';
        $message = "رزرو {$type} مهمان نهایی شد. لطفاً برای پذیرش آماده باشید.";

        $this->notificationService->notifyBoombaanTourLeader(
            passenger: $boombaan,
            title: $title,
            message: $message,
            alertable: $reservation,
            smsTokens: []
        );
    }
}
