<?php

namespace App\Listeners;

use App\Events\ReservationCancelled;
use App\Services\NotificationService;

class NotifyGuestOnReservationCancelled
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(ReservationCancelled $event): void
    {
        $reservation = $event->reservation;
        $passenger = $reservation->passenger;

        if (! $passenger) {
            return;
        }

        $type = $event->isAccommodationReservation() ? 'اقامتگاه' : 'تور';
        $trackingCode = $reservation->tracking_code;

        if ($event->cancelledBy === 'traveler') {
            $message = "لغو رزرو {$type} شما با کد پیگیری {$trackingCode} با موفقیت ثبت شد.";
        } else {
            $actor = match ($event->cancelledBy) {
                'boombaan' => 'بوم‌بان',
                'tour_leader' => 'تورلیدر',
                default => 'برگزارکننده',
            };

            $message = "رزرو {$type} شما با کد پیگیری {$trackingCode} توسط {$actor} لغو شد.";

            if ($event->reason) {
                $message .= " دلیل: {$event->reason}";
            }
        }

        $this->notificationService->notifyGuest(
            passenger: $passenger,
            message: $message,
            smsTokens: [
                'tracking_code' => $trackingCode,
                'type' => $type,
            ]
        );
    }
}
