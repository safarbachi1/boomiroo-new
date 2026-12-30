<?php

namespace App\Listeners;

use App\Events\ReservationApproved;
use App\Services\NotificationService;

class NotifyProvinceAgentOnReservationApproved
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(ReservationApproved $event): void
    {
        try {

            $reservation = $event->reservation;
            $provinceId = $this->notificationService->getProvinceFromReservation($reservation);

            if (! $provinceId) {
                return;
            }

            $type = $event->isAccommodationReservation() ? 'اقامتگاه' : 'تور';
            $title = 'رزرو تأیید شد';
            $message = "رزرو {$type} در استان شما تأیید شد.";

            try {
                $this->notificationService->notifyProvinceAgent(
                    title: $title,
                    message: $message,
                    provinceId: $provinceId,
                    type: 'info'
                );
            } catch (\Throwable $notificationError) {
                \Log::warning(
                    'Province agent notification skipped after reservation approval',
                    [
                        'reservation_id' => $reservation->id,
                        'error' => $notificationError->getMessage(),
                    ]
                );
            }

        } catch (\Throwable $e) {

            \Log::error(
                'NotifyProvinceAgentOnReservationApproved failed',
                [
                    'reservation_id' => $event->reservation->id ?? null,
                    'error' => $e->getMessage(),
                ]
            );
        }
    }
}
