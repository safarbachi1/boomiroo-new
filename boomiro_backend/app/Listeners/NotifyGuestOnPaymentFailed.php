<?php

namespace App\Listeners;

use App\Events\PaymentFailed;
use App\Services\NotificationService;

class NotifyGuestOnPaymentFailed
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

        $passenger = $reservation->passenger;

        if (! $passenger) {
            return;
        }

        $message = "پرداخت شما ناموفق بود. لطفاً مجدداً اقدام نمایید.";

        $this->notificationService->notifyGuest(
            passenger: $passenger,
            message: $message,
            smsTokens: []
        );
    }
}
