<?php

namespace App\Listeners;

use App\Events\ReservationCreated;
use App\Services\NotificationService;

class NotifyProvinceAgentOnReservationCreated
{
    public function __construct(
        private NotificationService $notificationService
    ) {}

    public function handle(ReservationCreated $event): void
    {
        try {
            $reservation = $event->reservation;

            $provinceId = $this->notificationService
                ->getProvinceFromReservation($reservation);

            if (!$provinceId) {
                return;
            }

            $this->notificationService->notifyProvinceAgent(
                title: 'رزرو جدید در استان',
                message: 'درخواست رزرو جدیدی در حوزه فعالیت شما ثبت شده.',
                provinceId: $provinceId,
                type: 'info'
            );

        } catch (\Throwable $e) {

            \Illuminate\Support\Facades\Log::error(
                'Province agent notification failed',
                [
                    'reservation_id' => $event->reservation->id ?? null,
                    'error' => $e->getMessage(),
                ]
            );

        }
    }
}