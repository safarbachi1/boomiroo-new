<?php

namespace App\Listeners;

use App\Events\UserRegistered;
use App\Services\NotificationService;

class NotifyAdminOnUserRegistered
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(UserRegistered $event): void
    {
        $passenger = $event->passenger;

        $title = 'کاربر جدید ثبت‌نام کرد';
        $message = "کاربر جدیدی با شماره {$passenger->mobile} ثبت‌نام کرد.";

        $this->notificationService->notifyAdmin(
            title: $title,
            message: $message,
            type: 'info'
        );
    }
}
