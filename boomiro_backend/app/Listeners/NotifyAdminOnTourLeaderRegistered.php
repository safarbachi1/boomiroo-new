<?php

namespace App\Listeners;

use App\Events\TourLeaderRegistered;
use App\Services\NotificationService;

class NotifyAdminOnTourLeaderRegistered
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(TourLeaderRegistered $event): void
    {
        $tourLeader = $event->tourLeader;

        $name = $tourLeader->full_name ?: 'بدون نام';
        $mobile = $tourLeader->mobile ?: 'بدون شماره';

        $this->notificationService->notifyAdmin(
            title: 'تورلیدر جدید ثبت شد',
            message: "تورلیدر جدیدی با نام «{$name}» و شماره {$mobile} ثبت شد.",
            type: 'info'
        );
    }
}
