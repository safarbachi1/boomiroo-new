<?php

namespace App\Listeners;

use App\Events\ReservationFinalized;
use App\Services\NotificationService;

class NotifyGuestOnReservationFinalized
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(ReservationFinalized $event): void
    {
        $reservation = $event->reservation;
        $passenger = $reservation->passenger;

        if (! $passenger) {
            return;
        }

        $type = $event->isAccommodationReservation() ? 'اقامتگاه' : 'تور';
        $message = "رزرو شما نهایی شد. آماده سفر باشید!";

        $this->notificationService->notifyGuest(
            passenger: $passenger,
            message: $message,
            smsTokens: [
                'tracking_code' => $reservation->tracking_code,
                'type' => $type,
            ]
        );
    }
}
