<?php

namespace App\Services;

use App\Events\ReservationReminderTriggered;
use App\Models\AccommodationReservation;
use App\Models\TourReservation;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class ReservationReminderService
{
    public function run(string $scope = 'all', bool $dryRun = false): array
    {
        $stats = [
            'dry_run' => $dryRun,
            'accommodation_candidates' => 0,
            'tour_candidates' => 0,
            'claimed' => 0,
            'dispatched' => 0,
            'skipped_duplicate' => 0,
            'failed' => 0,
        ];

        if (in_array($scope, ['all', 'accommodations'], true)) {
            $this->processAccommodations($stats, $dryRun);
        }

        if (in_array($scope, ['all', 'tours'], true)) {
            $this->processTours($stats, $dryRun);
        }

        return $stats;
    }

    private function processAccommodations(array &$stats, bool $dryRun): void
    {
        /*
         * Accommodation reservations only contain a DATE for check-in.
         * Therefore reminders are calendar-day based:
         *
         * 48 hours => check-in two days from today
         * 24 hours => check-in tomorrow
         *
         * Scheduler runs this scope between 10:00 and 12:00 Tehran time.
         */
        foreach ([48 => 2, 24 => 1] as $hours => $daysAhead) {
            $targetDate = now()
                ->startOfDay()
                ->addDays($daysAhead)
                ->toDateString();

            AccommodationReservation::query()
                ->where('status', 'paid')
                ->whereDate('checkin', $targetDate)
                ->orderBy('id')
                ->chunkById(100, function ($reservations) use (
                    &$stats,
                    $dryRun,
                    $hours
                ) {
                    foreach ($reservations as $reservation) {
                        $stats['accommodation_candidates']++;

                        if ($dryRun) {
                            continue;
                        }

                        $startAt = $reservation->checkin
                            ? $reservation->checkin->copy()->startOfDay()
                            : null;

                        if (! $startAt) {
                            continue;
                        }

                        $this->claimAndDispatch(
                            type: 'accommodation',
                            reservation: $reservation,
                            hours: $hours,
                            startAt: $startAt,
                            stats: $stats
                        );
                    }
                });
        }
    }

    private function processTours(array &$stats, bool $dryRun): void
    {
        /*
         * Tour has an exact departure_at.
         *
         * This command is scheduled every 30 minutes.
         * A 60-minute forward window gives one missed scheduler run
         * some tolerance, while the unique DB claim prevents duplicates.
         */
        $now = now();

        foreach ([48, 24] as $hours) {
            $from = $now->copy()->addHours($hours);
            $to = $from->copy()->addMinutes(60);

            TourReservation::query()
                ->with('tour')
                ->where('status', 'paid')
                ->whereHas('tour', function ($query) use ($from, $to) {
                    $query
                        ->where('departure_at', '>=', $from)
                        ->where('departure_at', '<', $to);
                })
                ->orderBy('id')
                ->chunkById(100, function ($reservations) use (
                    &$stats,
                    $dryRun,
                    $hours
                ) {
                    foreach ($reservations as $reservation) {
                        $stats['tour_candidates']++;

                        if ($dryRun) {
                            continue;
                        }

                        $startAt = $reservation->tour?->departure_at;

                        if (! $startAt) {
                            continue;
                        }

                        $this->claimAndDispatch(
                            type: 'tour',
                            reservation: $reservation,
                            hours: $hours,
                            startAt: $startAt,
                            stats: $stats
                        );
                    }
                });
        }
    }

    private function claimAndDispatch(
        string $type,
        AccommodationReservation|TourReservation $reservation,
        int $hours,
        $startAt,
        array &$stats
    ): void {
        $now = now();

        /*
         * Atomic unique claim.
         *
         * The database UNIQUE constraint is the final protection against
         * duplicate SMS when cron/scheduler runs more than once.
         */
        $inserted = DB::table('reservation_reminder_dispatches')
            ->insertOrIgnore([
                'reservation_type' => $type,
                'reservation_id' => $reservation->id,
                'hours_before_start' => $hours,
                'start_at' => $startAt,
                'dispatched_at' => null,
                'error_message' => null,
                'created_at' => $now,
                'updated_at' => $now,
            ]);

        if ($inserted !== 1) {
            $stats['skipped_duplicate']++;

            return;
        }

        $stats['claimed']++;

        try {
            ReservationReminderTriggered::dispatch(
                $reservation,
                $hours
            );

            DB::table('reservation_reminder_dispatches')
                ->where('reservation_type', $type)
                ->where('reservation_id', $reservation->id)
                ->where('hours_before_start', $hours)
                ->update([
                    'dispatched_at' => now(),
                    'updated_at' => now(),
                ]);

            $stats['dispatched']++;
        } catch (\Throwable $exception) {
            /*
             * Keep the unique claim even after an exception.
             *
             * This deliberately prefers "no duplicate SMS" over blindly
             * retrying an event that may already have reached one listener.
             */
            DB::table('reservation_reminder_dispatches')
                ->where('reservation_type', $type)
                ->where('reservation_id', $reservation->id)
                ->where('hours_before_start', $hours)
                ->update([
                    'error_message' => substr(
                        $exception->getMessage(),
                        0,
                        5000
                    ),
                    'updated_at' => now(),
                ]);

            Log::error('Reservation reminder dispatch failed', [
                'reservation_type' => $type,
                'reservation_id' => $reservation->id,
                'hours_before_start' => $hours,
                'error' => $exception->getMessage(),
            ]);

            $stats['failed']++;
        }
    }
}
