<?php

namespace App\Listeners;

use App\Events\ReservationCancelled;
use App\Services\NotificationService;

class NotifyBoombaanOnReservationCancelled
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(ReservationCancelled $event): void
    {
        if ($event->cancelledBy !== 'traveler') {
            return;
        }

        $reservation = $event->reservation;

        if ($event->isAccommodationReservation()) {
            $owner = $reservation->accommodation?->boombaan;
            $type = 'اقامتگاه';
            $name = $reservation->accommodation?->name;
        } else {
            $owner = $reservation->tour?->tourLeader;
            $type = 'تور';
            $name = $reservation->tour?->title;
        }

        if (
            ! $owner ||
            (! $owner->isBoombaan() && ! $owner->isTourLeader()) ||
            ! $name
        ) {
            return;
        }

        $guestName = $reservation->passenger?->full_name ?? 'مسافر';

        $message = "مسافر {$guestName} رزرو {$type} «{$name}» با کد پیگیری {$reservation->tracking_code} را لغو کرد.";

        if ($event->reason) {
            $message .= " دلیل: {$event->reason}";
        }

        $this->notificationService->notifyBoombaanTourLeader(
            passenger: $owner,
            title: 'لغو رزرو توسط مسافر',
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
