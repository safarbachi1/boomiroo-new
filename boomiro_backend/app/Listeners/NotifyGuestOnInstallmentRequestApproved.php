<?php

namespace App\Listeners;

use App\Events\InstallmentRequestApproved;
use App\Services\NotificationService;

class NotifyGuestOnInstallmentRequestApproved
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(InstallmentRequestApproved $event): void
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
            "درخواست اقساطی رزرو {$type} شما "
            . "با کد پیگیری {$reservation->tracking_code} تأیید شد.";

        $downPayment = (float) ($event->installmentRequest->down_payment ?? 0);

        if ($downPayment > 0) {
            $message .=
                " مبلغ پیش‌پرداخت: "
                . number_format($downPayment)
                . " تومان.";
        }

        $message .= " لطفاً برای ادامه پرداخت وارد حساب کاربری شوید.";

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
