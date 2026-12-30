<?php

namespace App\Services;

use App\Models\AccommodationReservation;
use App\Models\Location\City;
use App\Models\HeadCommission;
use App\Models\TourReservation;
use App\Models\User;

class HeadCommissionService
{
    public function recordForReservation(object $reservation): void
    {
        $type = null;
        $provinceId = null;
        $creatorId = null;

        if ($reservation instanceof AccommodationReservation) {
            $type = 'accommodation';
            $reservation->loadMissing('accommodation');
            $accommodation = $reservation->accommodation;
            $provinceId = $accommodation?->province_id;
            $creatorId = $accommodation?->created_by;
        } elseif ($reservation instanceof TourReservation) {
            $type = 'tour';
            $reservation->loadMissing('tour.accommodation');
            $tour = $reservation->tour;
            $creatorId = $tour?->created_by;
            $provinceId = $tour?->accommodation?->province_id;

            if (! $provinceId && ($tour?->destination_city_id || $tour?->origin_city_id)) {
                $cityId = $tour->destination_city_id ?: $tour->origin_city_id;
                $provinceId = City::where('id', $cityId)->value('province_id');
            }
        }

        if (! $type || ! $creatorId) {
            return;
        }

        $baseAmount = (int) ($reservation->final_price ?? 0);
        if ($baseAmount <= 0) {
            return;
        }

        $head = User::find($creatorId);
        if (! $head || ! method_exists($head, 'hasRole') || ! $head->hasRole('head')) {
            return;
        }

        $percent = (float) ($head->commission_percent ?? 0);
        if ($percent <= 0) {
            return;
        }

        $commissionAmount = (int) round(($baseAmount * $percent) / 100);

        HeadCommission::firstOrCreate(
            [
                'head_id' => $head->id,
                'reservation_type' => $type,
                'reservation_id' => $reservation->id,
            ],
            [
                'province_id' => $provinceId,
                'base_amount' => $baseAmount,
                'commission_percent' => $percent,
                'commission_amount' => $commissionAmount,
                'status' => 'pending',
            ]
        );
    }
}
