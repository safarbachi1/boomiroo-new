<?php

namespace App\Listeners;

use App\Events\ReservationApproved;
use App\Services\NotificationService;

class NotifyGuestOnReservationApproved
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(ReservationApproved $event): void
    {
        try {

            $reservation = $event->reservation;
            $passenger = $reservation->passenger;

            if (! $passenger || ! $passenger->isTraveler()) {
                return;
            }

            $type = $event->isAccommodationReservation() ? 'اقامتگاه' : 'تور';
            $message = 'رزرو شما توسط میزبان تأیید شد.';

            $this->notificationService->notifyGuest(
                passenger: $passenger,
                message: $message,
                smsTokens: [
                    'tracking_code' => $reservation->tracking_code,
                    'type' => $type
                ]
            );

        } catch (\Throwable $e) {

            \Log::error(
                'NotifyGuestOnReservationApproved failed',
                [
                    'reservation_id' => $event->reservation->id ?? null,
                    'error' => $e->getMessage(),
                ]
            );
        }
    }
}