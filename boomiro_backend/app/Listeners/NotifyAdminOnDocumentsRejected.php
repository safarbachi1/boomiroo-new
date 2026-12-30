<?php

namespace App\Listeners;

use App\Events\DocumentsRejected;
use App\Services\NotificationService;

class NotifyAdminOnDocumentsRejected
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(DocumentsRejected $event): void
    {
        $passenger = $event->reservation->passenger;

        if (! $passenger) {
            return;
        }

        $title = 'رد مدارک';
        $message = "مدارک کاربر «{$passenger->full_name}» (شماره {$passenger->mobile}) رد شد.";

        if ($event->reason) {
            $message .= " توضیح: {$event->reason}";
        }

        $this->notificationService->notifyAdmin(
            title: $title,
            message: $message,
            type: 'warning'
        );
    }
}
