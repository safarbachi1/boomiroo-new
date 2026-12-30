<?php

namespace App\Listeners;

use App\Events\ReservationApproved;
use App\Services\NotificationService;

class NotifyAdminOnReservationApproved
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(ReservationApproved $event): void
    {
        try {

            $reservation = $event->reservation;
            $type = $event->isAccommodationReservation() ? 'اقامتگاه' : 'تور';

            $title = 'رزرو تأیید شد';
            $message = "رزرو {$type} با کد پیگیری {$reservation->tracking_code} توسط میزبان تأیید شد.";

            $this->notificationService->notifyAdmin(
                title: $title,
                message: $message,
                type: 'info'
            );

        } catch (\Throwable $e) {

            \Log::error(
                'NotifyAdminOnReservationApproved failed',
                [
                    'reservation_id' => $event->reservation->id ?? null,
                    'error' => $e->getMessage(),
                ]
            );
        }
    }
}
