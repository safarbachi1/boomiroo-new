<?php

namespace App\Listeners;

use App\Events\DocumentsUploaded;
use App\Services\NotificationService;

class NotifyGuestOnDocumentsUploaded
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(DocumentsUploaded $event): void
    {
        $reservation = $event->reservation;
        $passenger = $reservation->passenger;

        if (! $passenger) {
            return;
        }

        $message = "مدارک شما با موفقیت ثبت شد. در انتظار تأیید مدیریت.";

        $this->notificationService->notifyGuest(
            passenger: $passenger,
            message: $message,
            smsTokens: []
        );
    }
}
