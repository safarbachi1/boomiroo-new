<?php

namespace App\Listeners;

use App\Events\ReservationReminderTriggered;
use App\Services\NotificationService;

class NotifyGuestOnReservationReminder
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(ReservationReminderTriggered $event): void
    {
        $reservation = $event->reservation;
        $passenger = $reservation->passenger;
        $hoursBeforeStart = $event->hoursBeforeStart;

        if (! $passenger || ! $passenger->isTraveler()) {
            return;
        }

        $type = $event->isAccommodationReservation() ? 'اقامتگاه' : 'تور';

        if ($event->isAccommodationReservation()) {
            if (! $reservation->checkin || ! $reservation->accommodation) {
                return;
            }

            $startDate = $reservation->checkin->format('Y/m/d');
            $name = $reservation->accommodation->name;
        } else {
            if (! $reservation->tour?->departure_at) {
                return;
            }

            $startDate = $reservation->tour->departure_at->format('Y/m/d');
            $name = $reservation->tour->title;
        }

        $message = "یادآوری: {$hoursBeforeStart} ساعت تا شروع {$type} «{$name}» در تاریخ {$startDate} باقی مانده است. جزئیات را در پروفایل ببینید.";

        $this->notificationService->notifyGuest(
            passenger: $passenger,
            message: $message,
            smsTokens: [
                'hours' => $hoursBeforeStart,
                'type' => $type,
                'name' => $name,
                'date' => $startDate,
                'tracking_code' => $reservation->tracking_code,
            ]
        );
    }
}
