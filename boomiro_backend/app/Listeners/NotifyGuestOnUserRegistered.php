<?php

namespace App\Listeners;

use App\Events\UserRegistered;
use App\Services\NotificationService;

class NotifyGuestOnUserRegistered
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(UserRegistered $event): void
    {
        $passenger = $event->passenger;

        if (!$passenger->isTraveler()) {
            return;
        }

        $message = 'ثبت‌نام شما با موفقیت انجام شد.';

        $this->notificationService->notifyGuest(
            passenger: $passenger,
            message: $message,
            smsTokens: [
                'name' => $passenger->full_name,
                'user_id' => $passenger->id
            ]
        );
    }
}