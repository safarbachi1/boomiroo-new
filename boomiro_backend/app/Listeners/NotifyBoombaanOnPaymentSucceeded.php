<?php

namespace App\Listeners;

use App\Events\PaymentSucceeded;
use App\Services\NotificationService;

class NotifyBoombaanOnPaymentSucceeded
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

        if ($reservation instanceof \App\Models\AccommodationReservation) {
            $boombaan = $reservation->accommodation?->boombaan;
            $type = 'اقامتگاه';
            $name = $reservation->accommodation?->name;
        } else {
            $boombaan = $reservation->tour?->tourLeader;
            $type = 'تور';
            $name = $reservation->tour?->title;
        }

        if (! $boombaan || (! $boombaan->isBoombaan() && ! $boombaan->isTourLeader()) || ! $name) {
            return;
        }

        $amount = number_format($payment->amount);
        $title = 'پرداخت موفق';
        $message = "پرداخت رزرو {$type} {$name} به مبلغ {$amount} تومان با موفقیت انجام شد. کد پیگیری: {$reservation->tracking_code}";

        $this->notificationService->notifyBoombaanTourLeader(
            passenger: $boombaan,
            title: $title,
            message: $message,
            alertable: $payment,
            smsTokens: [
                'amount' => $amount,
                'tracking_code' => $reservation->tracking_code,
                'type' => $type,
                'name' => $name,
            ]
        );
    }
}
