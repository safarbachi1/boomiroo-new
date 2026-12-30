<?php

namespace App\Listeners;

use App\Events\InstallmentRequestSubmitted;
use App\Services\NotificationService;

class NotifyGuestOnInstallmentRequestSubmitted
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(InstallmentRequestSubmitted $event): void
    {
        $reservation = $event->reservation;
        $passenger = $reservation->passenger;

        if (! $passenger) {
            return;
        }

        $type = $event->installmentRequest->accommodation_id
            ? 'اقامتگاه'
            : 'تور';

        $message =
            "درخواست پرداخت اقساطی رزرو {$type} شما "
            . "با کد پیگیری {$reservation->tracking_code} "
            . "ثبت شد و در انتظار بررسی مدیریت است.";

        $this->notificationService->notifyGuest(
            passenger: $passenger,
            message: $message,
            smsTokens: [
                'tracking_code' => $reservation->tracking_code,
                'type' => $type,
            ]
        );
    }
}
