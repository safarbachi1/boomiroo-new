<?php

namespace App\Listeners;

use App\Events\BoombanRegistered;
use App\Services\NotificationService;

class NotifyAdminOnBoombaanRegistered
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(BoombanRegistered $event): void
    {
        $boombaan = $event->boombaan;

        $title = 'بومبان جدید ثبت‌نام کرد';
        $message = 'میزبان جدید ثبت‌نام کرده. نیاز به بررسی دارد.';

        $this->notificationService->notifyAdmin(
            title: $title,
            message: $message,
            type: 'info'
        );
    }
}