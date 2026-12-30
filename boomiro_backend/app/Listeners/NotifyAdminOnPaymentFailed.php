<?php

namespace App\Listeners;

use App\Events\PaymentFailed;
use App\Services\NotificationService;

class NotifyAdminOnPaymentFailed
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(PaymentFailed $event): void
    {
        $payment = $event->payment;
        $reservation = $payment->reservationable;

        if (! $reservation instanceof \App\Models\AccommodationReservation && ! $reservation instanceof \App\Models\TourReservation) {
            return;
        }

        $type = $reservation instanceof \App\Models\AccommodationReservation ? 'اقامتگاه' : 'تور';

        $title = 'پرداخت ناموفق';
        $message = "پرداخت رزرو {$type} با کد پیگیری {$reservation->tracking_code} ناموفق بوده است. جهت پیگیری دستی بررسی شود.";

        $this->notificationService->notifyAdmin(
            title: $title,
            message: $message,
            type: 'warning'
        );
    }
}
