<?php

namespace App\Listeners;

use App\Events\DocumentsApproved;
use App\Services\NotificationService;

class NotifyGuestOnDocumentsApproved
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(DocumentsApproved $event): void
    {
        $reservation = $event->reservation;
        $passenger = $reservation->passenger;

        if (! $passenger) {
            return;
        }

        $message = "مدارک شما تأیید شد.";

        $this->notificationService->notifyGuest(
            passenger: $passenger,
            message: $message,
            smsTokens: []
        );
    }
}
