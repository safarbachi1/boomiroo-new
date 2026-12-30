<?php

namespace App\Listeners;

use App\Events\ReservationReminderTriggered;
use App\Services\NotificationService;

class NotifyBoombaanOnReservationReminder
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(ReservationReminderTriggered $event): void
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
        $hours = $event->hoursBeforeStart;
        $title = 'یادآوری رزرو';
        $message = $event->isAccommodationReservation()
            ? "یادآوری: مهمان شما {$hours} ساعت دیگر وارد اقامتگاه خواهد شد."
            : "یادآوری: مهمان شما {$hours} ساعت دیگر در تور شما حضور خواهد داشت.";

        $this->notificationService->notifyBoombaanTourLeader(
            passenger: $boombaan,
            title: $title,
            message: $message,
            alertable: $reservation,
            smsTokens: []
        );
    }
}
