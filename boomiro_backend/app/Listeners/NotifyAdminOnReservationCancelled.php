<?php

namespace App\Listeners;

use App\Events\ReservationCancelled;
use App\Services\NotificationService;

class NotifyAdminOnReservationCancelled
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(ReservationCancelled $event): void
    {
        $reservation = $event->reservation;
        $type = $event->isAccommodationReservation() ? 'اقامتگاه' : 'تور';

        $actor = match ($event->cancelledBy) {
            'traveler' => 'مسافر',
            'boombaan' => 'بوم‌بان',
            'tour_leader' => 'تورلیدر',
            default => 'نامشخص',
        };

        $title = 'لغو رزرو';

        $message = "رزرو {$type} با کد پیگیری {$reservation->tracking_code} توسط {$actor} لغو شده است.";

        if ($event->reason) {
            $message .= " دلیل: {$event->reason}";
        }

        $this->notificationService->notifyAdmin(
            title: $title,
            message: $message,
            type: 'warning'
        );
    }
}
