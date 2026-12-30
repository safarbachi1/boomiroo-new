<?php

namespace App\Listeners;

use App\Events\InstallmentPaymentCompleted;
use App\Services\NotificationService;

class NotifyProviderOnInstallmentPaymentCompleted
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(InstallmentPaymentCompleted $event): void
    {
        $payment = $event->installmentPayment;

        $payment->loadMissing([
            'request.passenger',
            'request.tour.tourLeader',
            'request.accommodation.boombaan',
        ]);

        $request = $payment->request;

        if (! $request) {
            return;
        }

        $passenger = $request->passenger;

        if ($request->tour_id) {
            $provider = $request->tour?->tourLeader;
            $type = 'تور';
        } else {
            $provider = $request->accommodation?->boombaan;
            $type = 'اقامتگاه';
        }

        if (! $provider) {
            return;
        }

        $amount = number_format((float) $payment->amount);
        $passengerName = $passenger?->full_name ?: 'مسافر';

        $message =
            "قسط شماره {$payment->installment_number} "
            . "رزرو {$type} توسط «{$passengerName}» "
            . "به مبلغ {$amount} تومان پرداخت شد.";

        $this->notificationService->notifyBoombaanTourLeader(
            passenger: $provider,
            title: 'پرداخت قسط رزرو',
            message: $message,
            alertable: $request,
            smsTokens: [
                'installment_number' => $payment->installment_number,
                'amount' => $payment->amount,
            ]
        );
    }
}
