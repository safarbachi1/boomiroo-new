<?php

namespace App\Listeners;

use App\Events\DocumentsApproved;
use App\Services\NotificationService;

class NotifyAdminOnDocumentsApproved
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(DocumentsApproved $event): void
    {
        $passenger = $event->reservation->passenger;

        if (! $passenger) {
            return;
        }

        $title = 'تأیید مدارک';
        $message = "مدارک کاربر «{$passenger->full_name}» (شماره {$passenger->mobile}) تأیید شد.";

        $this->notificationService->notifyAdmin(
            title: $title,
            message: $message,
            type: 'success'
        );
    }
}
