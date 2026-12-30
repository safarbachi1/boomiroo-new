<?php

namespace App\Observers;

use App\Events\TourLeaderRegistered;
use App\Models\Passenger;
use Illuminate\Support\Facades\Log;

class PassengerRoleObserver
{
    public function created(Passenger $passenger): void
    {
        if ((int) $passenger->type !== Passenger::TYPE_TOUR_LEADER) {
            return;
        }

        $this->dispatchTourLeaderRegistered($passenger, 'created');
    }

    public function updated(Passenger $passenger): void
    {
        if (! $passenger->wasChanged('type')) {
            return;
        }

        if ((int) $passenger->type !== Passenger::TYPE_TOUR_LEADER) {
            return;
        }

        $this->dispatchTourLeaderRegistered($passenger, 'role_changed');
    }

    private function dispatchTourLeaderRegistered(
        Passenger $passenger,
        string $source
    ): void {
        try {
            TourLeaderRegistered::dispatch($passenger);
        } catch (\Throwable $notificationException) {
            Log::error(
                'TourLeaderRegistered notification dispatch failed',
                [
                    'passenger_id' => $passenger->id,
                    'source' => $source,
                    'error' => $notificationException->getMessage(),
                ]
            );
        }
    }
}
