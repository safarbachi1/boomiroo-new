<?php

namespace App\Listeners;

use App\Events\InstallmentRequestSubmitted;
use App\Services\NotificationService;

class NotifyAdminOnInstallmentRequestSubmitted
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

        $title = 'درخواست اقساطی جدید';

        $message =
            "درخواست اقساطی جدید برای رزرو {$type} "
            . "با کد پیگیری {$reservation->tracking_code} "
            . "توسط «{$passenger->full_name}» ثبت شد. "
            . "لطفاً بررسی شود.";

        $this->notificationService->notifyAdmin(
            title: $title,
            message: $message,
            type: 'info'
        );
    }
}
