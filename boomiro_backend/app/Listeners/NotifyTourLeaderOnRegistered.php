<?php

namespace App\Listeners;

use App\Events\TourLeaderRegistered;
use App\Services\NotificationService;

class NotifyTourLeaderOnRegistered
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(TourLeaderRegistered $event): void
    {
        $tourLeader = $event->tourLeader;

        $this->notificationService->notifyBoombaanTourLeader(
            passenger: $tourLeader,
            title: 'ثبت‌نام تورلیدر',
            message: 'ثبت‌نام شما به‌عنوان تورلیدر با موفقیت انجام شد.',
            alertable: $tourLeader,
            smsTokens: [
                'name' => $tourLeader->full_name,
                'user_id' => $tourLeader->id,
            ]
        );
    }
}
