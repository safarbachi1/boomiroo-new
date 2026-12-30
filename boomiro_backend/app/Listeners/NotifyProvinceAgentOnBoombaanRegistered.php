<?php

namespace App\Listeners;

use App\Events\BoombanRegistered;
use App\Services\NotificationService;

class NotifyProvinceAgentOnBoombaanRegistered
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(BoombanRegistered $event): void
    {
        $boombaan = $event->boombaan;
        $provinceId = $this->notificationService->getProvinceFromPassenger($boombaan);

        if (!$provinceId) {
            return;
        }

        $title = 'بومبان جدید در استان شما';
        $message = 'میزبان جدیدی در استان شما فعالیت خود را شروع کرده.';

        $this->notificationService->notifyProvinceAgent(
            title: $title,
            message: $message,
            provinceId: $provinceId,
            type: 'info'
        );
    }
}