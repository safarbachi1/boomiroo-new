<?php

namespace App\Listeners;

use App\Events\ReservationCreated;
use App\Services\NotificationService;

class NotifyGuestOnReservationCreated
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(ReservationCreated $event): void
    {
        $reservation = $event->reservation;
        $passenger = $reservation->passenger;

        if (!$passenger->isTraveler()) {
            return;
        }

        $type = $event->isAccommodationReservation() ? 'اقامتگاه' : 'تور';
        $message = 'درخواست رزرو شما ثبت شد و در انتظار تأیید میزبان است.';

        $this->notificationService->notifyGuest(
            passenger: $passenger,
            message: $message,
            smsTokens: [
                'tracking_code' => $reservation->tracking_code,
                'type' => $type
            ]
        );
    }
}