<?php

namespace App\Listeners;

use App\Events\UserRegistered;
use App\Services\NotificationService;

class NotifyProvinceAgentOnUserRegistered
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(UserRegistered $event): void
    {
        $passenger = $event->passenger;

        if (! $passenger->province_id) {
            return;
        }

        $title = 'کاربر جدید در استان';
        $message = "کاربر جدیدی در استان شما ثبت‌نام کرد.";

        $this->notificationService->notifyProvinceAgent(
            title: $title,
            message: $message,
            provinceId: $passenger->province_id,
            type: 'info'
        );
    }
}
