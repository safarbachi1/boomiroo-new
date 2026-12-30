<?php

namespace App\Listeners;

use App\Events\InstallmentPaymentCompleted;
use App\Services\NotificationService;

class NotifyAdminOnInstallmentPaymentCompleted
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(InstallmentPaymentCompleted $event): void
    {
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
            . "به مبلغ {$amount} تومان پرداخت شد.";

        $this->notificationService->notifyAdmin(
            title: 'پرداخت قسط',
            message: $message,
            type: 'success'
        );
    }
}
