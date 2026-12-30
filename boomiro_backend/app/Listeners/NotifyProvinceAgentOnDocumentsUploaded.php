<?php

namespace App\Listeners;

use App\Events\DocumentsUploaded;
use App\Services\NotificationService;

class NotifyProvinceAgentOnDocumentsUploaded
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(DocumentsUploaded $event): void
    {
        $reservation = $event->reservation;
        $provinceId = $this->notificationService->getProvinceFromReservation($reservation);

        if (! $provinceId) {
            return;
        }

        $title = 'مدارک جدید در استان';
        $message = "کاربر استان شما مدارک جدید ارسال کرده. جهت پیگیری در جریان باشید.";

        $this->notificationService->notifyProvinceAgent(
            title: $title,
            message: $message,
            provinceId: $provinceId,
            type: 'info'
        );
    }
}
