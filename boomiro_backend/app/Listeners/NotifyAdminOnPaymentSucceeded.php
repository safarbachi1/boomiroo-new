<?php

namespace App\Listeners;

use App\Events\PaymentSucceeded;
use App\Services\NotificationService;

class NotifyAdminOnPaymentSucceeded
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(PaymentSucceeded $event): void
    {
        $payment = $event->payment;
        $reservation = $payment->reservationable;

        if (! $reservation instanceof \App\Models\AccommodationReservation && ! $reservation instanceof \App\Models\TourReservation) {
            return;
        }

        $type = $reservation instanceof \App\Models\AccommodationReservation ? 'اقامتگاه' : 'تور';
        $amount = number_format($payment->amount);

        $title = 'پرداخت جدید';
        $message = 'پرداخت جدیدی از طرف کاربر انجام شده.';

        $this->notificationService->notifyAdmin(
            title: $title,
            message: $message,
            type: 'info'
        );
    }
}
