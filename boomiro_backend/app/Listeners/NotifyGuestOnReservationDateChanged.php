<?php

namespace App\Listeners;

use App\Events\ReservationDateChanged;
use App\Services\NotificationService;

class NotifyGuestOnReservationDateChanged
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(ReservationDateChanged $event): void
    {
        $reservation = $event->reservation;
        $passenger = $reservation->passenger;

        if (! $passenger) {
            return;
        }

        $message = "رزرو شما دچار تغییر شده. لطفاً وارد پنل شوید و بررسی کنید.";

        $this->notificationService->notifyGuest(
            passenger: $passenger,
            message: $message,
            smsTokens: [
                'tracking_code' => $reservation->tracking_code,
            ]
        );
    }
}
