<?php

namespace App\Listeners;

use App\Events\ReservationApproved;
use App\Services\NotificationService;
use Illuminate\Support\Facades\Log;

class NotifyGuestOnPaymentRequired
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(ReservationApproved $event): void
    {
        try {

            $reservation = $event->reservation;

            $reservation->load('passenger');

            $passenger = $reservation->passenger;

            if (! $passenger) {
                Log::warning('Payment SMS skipped: passenger missing', [
                    'reservation_id'=>$reservation->id,
                ]);
                return;
            }

            Log::info('Payment SMS target found', [
                'reservation_id'=>$reservation->id,
                'passenger_id'=>$passenger->id,
                'mobile'=>$passenger->mobile ?? null,
                'type'=>$passenger->type ?? null,
            ]);

            $type = $event->isAccommodationReservation()
                ? 'اقامتگاه'
                : 'تور';

            $message =
                "رزرو {$type} شما تایید شد. لطفاً جهت تکمیل رزرو پرداخت را انجام دهید. "
                ."کد پیگیری: {$reservation->tracking_code}";

            $this->notificationService->notifyGuest(
                passenger: $passenger,
                message: $message,
                smsTokens: [
                    'tracking_code' => $reservation->tracking_code,
                    'type' => $type,
                ]
            );


        } catch (\Throwable $e) {

            Log::error(
                'NotifyGuestOnPaymentRequired failed',
                [
                    'reservation_id' => $event->reservation->id ?? null,
                    'error' => $e->getMessage(),
                ]
            );

        }
    }
}
