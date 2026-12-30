<?php

namespace App\Listeners;

use App\Events\DocumentsUploaded;
use App\Services\NotificationService;

class NotifyAdminOnDocumentsUploaded
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(DocumentsUploaded $event): void
    {
        $reservation = $event->reservation;
        $passenger = $reservation->passenger;
        $type = $event->isAccommodationReservation() ? 'اقامتگاه' : 'تور';

        $title = 'مدارک جدید';
        $message = "کاربر «{$passenger->full_name}» (شماره {$passenger->mobile}) مدارک جدید بارگذاری کرده. لطفاً بررسی فرمایید.";

        $this->notificationService->notifyAdmin(
            title: $title,
            message: $message,
            type: 'info'
        );
    }
}
