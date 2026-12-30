<?php

namespace App\Listeners;

use App\Events\PaymentSucceeded;
use App\Services\NotificationService;

class NotifyProvinceAgentOnPaymentSucceeded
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

        $provinceId = $this->notificationService->getProvinceFromReservation($reservation);

        if (! $provinceId) {
            return;
        }

        $type = $reservation instanceof \App\Models\AccommodationReservation ? 'اقامتگاه' : 'تور';

        $title = 'پرداخت جدید';
        $message = "پرداخت جدیدی برای رزرو {$type} در محدوده استان شما انجام شده است.";

        $this->notificationService->notifyProvinceAgent(
            title: $title,
            message: $message,
            provinceId: $provinceId,
            type: 'info'
        );
    }
}
