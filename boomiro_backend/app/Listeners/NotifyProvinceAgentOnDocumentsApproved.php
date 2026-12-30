<?php

namespace App\Listeners;

use App\Events\DocumentsApproved;
use App\Services\NotificationService;

class NotifyProvinceAgentOnDocumentsApproved
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(DocumentsApproved $event): void
    {
        $provinceId = $this->notificationService->getProvinceFromReservation($event->reservation);

        if (! $provinceId) {
            return;
        }

        $title = 'تأیید مدارک در استان';
        $message = 'مدارک کاربر استان شما تأیید شد.';

        $this->notificationService->notifyProvinceAgent(
            title: $title,
            message: $message,
            provinceId: $provinceId,
            type: 'success'
        );
    }
}
