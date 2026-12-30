<?php

namespace App\Listeners;

use App\Events\InstallmentPaymentCompleted;
use App\Services\NotificationService;

class NotifyGuestOnInstallmentPaymentCompleted
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(InstallmentPaymentCompleted $event): void
    {
        $payment = $event->installmentPayment;

        $payment->loadMissing('request.passenger');

        $passenger = $payment->request?->passenger;

        if (! $passenger) {
            return;
        }

        $amount = number_format((float) $payment->amount);

        $message =
            "قسط شماره {$payment->installment_number} "
            . "به مبلغ {$amount} تومان با موفقیت پرداخت شد.";

        $this->notificationService->notifyGuest(
            passenger: $passenger,
            message: $message,
            smsTokens: [
                'installment_number' => $payment->installment_number,
                'amount' => $payment->amount,
            ]
        );
    }
}
