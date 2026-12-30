<?php

namespace App\Listeners;

use App\Events\InstallmentReminderTriggered;
use App\Services\NotificationService;

class NotifyAdminOnInstallmentReminderTriggered
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(InstallmentReminderTriggered $event): void
    {
        if ($event->reminderType !== 'overdue_one_day') {
            return;
        }

        $payment = $event->installmentPayment;

        $payment->loadMissing('request.passenger');

        $request = $payment->request;
        $passenger = $request?->passenger;

        if (! $request || ! $passenger) {
            return;
        }

        $type = $request->tour_id ? 'تور' : 'اقامتگاه';
        $amount = number_format((float) $payment->amount);

        $message =
            "قسط شماره {$payment->installment_number} "
            . "رزرو اقساطی {$type} کاربر «{$passenger->full_name}» "
            . "به مبلغ {$amount} تومان یک روز از سررسید گذشته "
            . "و هنوز پرداخت نشده است.";

        $this->notificationService->notifyAdmin(
            title: 'تأخیر در پرداخت قسط',
            message: $message,
            type: 'warning'
        );
    }
}
