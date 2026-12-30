<?php

namespace App\Listeners;

use App\Events\SupportTicketCreated;
use App\Models\Passenger;
use App\Services\NotificationService;

class NotifyProvinceAgentOnSupportTicketCreated
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(SupportTicketCreated $event): void
    {
        $passenger = $event->passenger;

        if (! $passenger || ! $passenger->province_id) {
            return;
        }

        $title = 'گزارش جدید در استان';
        $message = 'کاربر در استان شما یک گزارش یا مشکل جدید ثبت کرده.';

        $this->notificationService->notifyProvinceAgent(
            title: $title,
            message: $message,
            provinceId: $passenger->province_id,
            type: 'info'
        );
    }
}
