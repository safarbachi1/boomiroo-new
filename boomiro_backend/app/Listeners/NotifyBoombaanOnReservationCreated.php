<?php

namespace App\Listeners;

use App\Events\ReservationCreated;
use App\Services\NotificationService;

class NotifyBoombaanOnReservationCreated
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(ReservationCreated $event): void
    {
        $reservation = $event->reservation;

        if ($event->isAccommodationReservation()) {
            $boombaan = $reservation->accommodation?->boombaan;
            $type = 'اقامتگاه';
            $name = $reservation->accommodation?->name;
        } else {
            $boombaan = $reservation->tour?->tourLeader;
            $type = 'تور';
            $name = $reservation->tour?->title;
        }

        if (! $boombaan || (! $boombaan->isBoombaan() && ! $boombaan->isTourLeader()) || ! $name) {
            return;
        }

        $guestName = $reservation->passenger?->full_name ?? 'کاربر';
        $title = 'رزرو جدید';
        $message = "کاربر {$guestName} برای {$type} {$name} درخواست رزرو ثبت کرده.";

        $this->notificationService->notifyBoombaanTourLeader(
            passenger: $boombaan,
            title: $title,
            message: $message,
            alertable: $reservation,
            smsTokens: [
                'tracking_code' => $reservation->tracking_code,
                'type' => $type,
                'name' => $name,
            ]
        );
    }
}
