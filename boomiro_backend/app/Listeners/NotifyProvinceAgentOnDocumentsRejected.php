<?php

namespace App\Listeners;

use App\Events\DocumentsRejected;
use App\Services\NotificationService;

class NotifyProvinceAgentOnDocumentsRejected
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(DocumentsRejected $event): void
    {
        $provinceId = $this->notificationService->getProvinceFromReservation($event->reservation);

        if (! $provinceId) {
            return;
        }

        $title = 'رد مدارک در استان';
        $message = 'مدارک کاربر استان شما رد شد.';

        if ($event->reason) {
            $message .= " توضیح: {$event->reason}";
        }

        $this->notificationService->notifyProvinceAgent(
            title: $title,
            message: $message,
            provinceId: $provinceId,
            type: 'warning'
        );
    }
}
