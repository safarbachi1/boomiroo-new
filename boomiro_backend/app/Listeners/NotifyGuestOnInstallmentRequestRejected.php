<?php

namespace App\Listeners;

use App\Events\InstallmentRequestRejected;
use App\Services\NotificationService;

class NotifyGuestOnInstallmentRequestRejected
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(InstallmentRequestRejected $event): void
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
            . "با کد پیگیری {$reservation->tracking_code} رد شد.";

        if ($event->reason) {
            $message .= " دلیل: {$event->reason}";
        }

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
