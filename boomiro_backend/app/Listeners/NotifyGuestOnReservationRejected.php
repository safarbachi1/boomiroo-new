<?php

namespace App\Listeners;

use App\Events\ReservationRejected;
use App\Services\NotificationService;

class NotifyGuestOnReservationRejected
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(ReservationRejected $event): void
    {
        $reservation = $event->reservation;
        $passenger = $reservation->passenger;

        if (! $passenger) {
            return;
        }

        $type = $event->isAccommodationReservation() ? 'اقامتگاه' : 'تور';
        $message = 'متأسفیم، رزرو شما توسط میزبان رد شد.';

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
