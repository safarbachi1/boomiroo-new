<?php

namespace App\Listeners;

use App\Events\PaymentSucceeded;
use App\Services\NotificationService;

class NotifyGuestOnPaymentSucceeded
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

        $passenger = $reservation->passenger;

        if (! $passenger || ! $passenger->isTraveler()) {
            return;
        }

        $message = 'پرداخت شما با موفقیت انجام شد.';

        $this->notificationService->notifyGuest(
            passenger: $passenger,
            message: $message,
            smsTokens: [
                'amount' => number_format($payment->amount),
                'tracking_code' => $reservation->tracking_code,
            ]
        );

        $this->notificationService->sendInvoiceSmsToGuest(
            passenger: $passenger,
            trackingCode: $reservation->tracking_code,
            paymentId: $payment->id
        );
    }
}
