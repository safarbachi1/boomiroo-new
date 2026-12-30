<?php

namespace App\Services;

use App\Models\Passenger;
use App\Models\User;
use Illuminate\Support\Collection;

class NotificationRecipientResolver
{
    /**
     * Resolve passenger recipients from form data.
     * When passenger_ids are provided, ONLY those passengers are returned (no filter merge).
     * When no one is selected (no passenger_ids and no audience filters), returns empty collection.
     */
    public function resolvePassengers(array $form): Collection
    {
        if (! empty($form['passenger_ids'])) {
            return Passenger::query()
                ->whereIn('id', (array) $form['passenger_ids'])
                ->get();
        }

        $hasAudienceFilter = ! empty($form['gender'])
            || ! empty($form['province_id'])
            || ! empty($form['audience_types']);

        if (! $hasAudienceFilter) {
            return Collection::make();
        }

        $query = Passenger::query();

        if (! empty($form['gender'])) {
            $genderMap = [
                1 => 1,
                2 => 0,
            ];

            $genders = collect($form['gender'])
                ->map(fn ($value) => $genderMap[$value] ?? null)
                ->filter(fn ($value) => $value !== null)
                ->unique()
                ->values()
                ->all();

            if (! empty($genders)) {
                $query->whereIn('gender', $genders);
            }
        }

        if (! empty($form['province_id'])) {
            $query->whereIn('province_id', (array) $form['province_id']);
        }

        $audienceTypes = collect($form['audience_types'] ?? []);

        $typeValues = $audienceTypes
            ->map(function ($audience) {
                return match ($audience) {
                    'traveler' => Passenger::TYPE_TRAVELER,
                    'boombaan' => Passenger::TYPE_BOOMBAAN,
                    'tour_leader' => Passenger::TYPE_TOUR_LEADER,
                    default => null,
                };
            })
            ->filter()
            ->values()
            ->all();

        $includeBranchHeads = $audienceTypes->contains('branch_head');

        if (! empty($typeValues) || $includeBranchHeads) {
            $query->where(function ($innerQuery) use ($typeValues, $includeBranchHeads): void {
                if (! empty($typeValues)) {
                    $innerQuery->whereIn('type', $typeValues);
                }

                if ($includeBranchHeads) {
                    if (! empty($typeValues)) {
                        $innerQuery->orWhereNull('branch_head_id');
                    } else {
                        $innerQuery->whereNull('branch_head_id');
                    }
                }
            });
        }

        return $query->get();
    }

    public function resolveUsers(array $form): Collection
    {
        if (empty($form['personnel'])) {
            return Collection::make();
        }

        return User::query()
            ->whereIn('id', (array) $form['personnel'])
            ->get();
    }

    /**
     * @return array{passengers: \Illuminate\Support\Collection, users: \Illuminate\Support\Collection}
     */
    public function resolveAll(array $form): array
    {
        return [
            'passengers' => $this->resolvePassengers($form),
            'users' => $this->resolveUsers($form),
        ];
    }
}
