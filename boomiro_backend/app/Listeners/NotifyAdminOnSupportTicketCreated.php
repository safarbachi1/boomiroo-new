<?php

namespace App\Listeners;

use App\Events\SupportTicketCreated;
use App\Services\NotificationService;

class NotifyAdminOnSupportTicketCreated
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(SupportTicketCreated $event): void
    {
        $title = 'گزارش یا درخواست پشتیبانی جدید';
        $message = 'کاربر یک گزارش یا مشکل جدید ثبت کرده.';

        $this->notificationService->notifyAdmin(
            title: $title,
            message: $message,
            type: 'info'
        );
    }
}
