<?php

namespace App\Listeners;

use App\Events\BoombanRegistered;
use App\Services\NotificationService;

class NotifyBoombaanOnRegistered
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(BoombanRegistered $event): void
    {
        $boombaan = $event->boombaan;

        $title = 'ثبت‌نام بومبان';
        $message = 'ثبت‌نام شما با موفقیت انجام شد.';

        $this->notificationService->notifyBoombaanTourLeader(
            passenger: $boombaan,
            title: $title,
            message: $message,
            alertable: $boombaan,
            smsTokens: [
                'name' => $boombaan->full_name,
                'user_id' => $boombaan->id
            ]
        );
    }
}