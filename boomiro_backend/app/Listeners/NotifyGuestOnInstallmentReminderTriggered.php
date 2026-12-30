<?php

namespace App\Listeners;

use App\Events\InstallmentReminderTriggered;
use App\Services\NotificationService;

class NotifyGuestOnInstallmentReminderTriggered
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(InstallmentReminderTriggered $event): void
    {
        $payment = $event->installmentPayment;

        $payment->loadMissing('request.passenger');

        $passenger = $payment->request?->passenger;

        if (! $passenger) {
            return;
        }

        $amount = number_format((float) $payment->amount);
        $number = $payment->installment_number;

        $message = match ($event->reminderType) {
            'three_days' =>
                "یادآوری اقساط: قسط شماره {$number} "
                . "به مبلغ {$amount} تومان سه روز دیگر سررسید می‌شود.",

            'due_today' =>
                "یادآوری اقساط: امروز سررسید قسط شماره {$number} "
                . "به مبلغ {$amount} تومان است. لطفاً پرداخت را انجام دهید.",

            'overdue_one_day' =>
                "قسط شماره {$number} به مبلغ {$amount} تومان "
                . "از موعد پرداخت گذشته است. لطفاً در اولین فرصت پرداخت نمایید.",

            default => null,
        };

        if (! $message) {
            return;
        }

        $this->notificationService->notifyGuest(
            passenger: $passenger,
            message: $message,
            smsTokens: [
                'installment_number' => $number,
                'amount' => $payment->amount,
                'reminder_type' => $event->reminderType,
            ]
        );
    }
}
