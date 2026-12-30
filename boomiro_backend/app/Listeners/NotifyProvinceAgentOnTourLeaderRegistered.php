<?php

namespace App\Listeners;

use App\Events\TourLeaderRegistered;
use App\Services\NotificationService;

class NotifyProvinceAgentOnTourLeaderRegistered
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(TourLeaderRegistered $event): void
    {
        $tourLeader = $event->tourLeader;

        $provinceId = $this->notificationService
            ->getProvinceFromPassenger($tourLeader);

        if (! $provinceId) {
            return;
        }

        $this->notificationService->notifyProvinceAgent(
            title: 'تورلیدر جدید در استان',
            message: 'تورلیدر جدیدی در استان شما ثبت شده است.',
            provinceId: $provinceId,
            type: 'info'
        );
    }
}
