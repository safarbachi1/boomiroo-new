<?php

namespace App\Services;

use App\Events\InstallmentReminderTriggered;
use App\Models\InstallmentPayment;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class InstallmentReminderService
{
    public function run(bool $dryRun = false): array
    {
        $stats = [
            'dry_run' => $dryRun,
            'three_days_candidates' => 0,
            'due_today_candidates' => 0,
            'overdue_one_day_candidates' => 0,
            'claimed' => 0,
            'dispatched' => 0,
            'skipped_duplicate' => 0,
            'failed' => 0,
        ];

        $targets = [
            'three_days' => now()->startOfDay()->addDays(3)->toDateString(),
            'due_today' => now()->startOfDay()->toDateString(),
            'overdue_one_day' => now()->startOfDay()->subDay()->toDateString(),
        ];

        foreach ($targets as $reminderType => $targetDate) {
            InstallmentPayment::query()
                ->with([
                    'request.passenger',
                    'request.tour.tourLeader',
                    'request.accommodation.boombaan',
                ])
                ->where('is_paid', false)
                ->whereDate('due_date', $targetDate)
                ->whereHas('request', function ($query) {
                    $query->where('status', 'approved');
                })
                ->orderBy('id')
                ->chunkById(
                    100,
                    function ($payments) use (
                        &$stats,
                        $dryRun,
                        $reminderType
                    ) {
                        foreach ($payments as $payment) {
                            $stats[
                                $reminderType . '_candidates'
                            ]++;

                            if ($dryRun) {
                                continue;
                            }

                            $this->claimAndDispatch(
                                payment: $payment,
                                reminderType: $reminderType,
                                stats: $stats
                            );
                        }
                    }
                );
        }

        return $stats;
    }

    private function claimAndDispatch(
        InstallmentPayment $payment,
        string $reminderType,
        array &$stats
    ): void {
        $now = now();

        $inserted = DB::table(
            'installment_reminder_dispatches'
        )->insertOrIgnore([
            'installment_payment_id' => $payment->id,
            'reminder_type' => $reminderType,
            'due_date' => $payment->due_date,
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
            InstallmentReminderTriggered::dispatch(
                $payment,
                $reminderType
            );

            DB::table('installment_reminder_dispatches')
                ->where('installment_payment_id', $payment->id)
                ->where('reminder_type', $reminderType)
                ->update([
                    'dispatched_at' => now(),
                    'updated_at' => now(),
                ]);

            $stats['dispatched']++;
        } catch (\Throwable $exception) {
            DB::table('installment_reminder_dispatches')
                ->where('installment_payment_id', $payment->id)
                ->where('reminder_type', $reminderType)
                ->update([
                    'error_message' => substr(
                        $exception->getMessage(),
                        0,
                        5000
                    ),
                    'updated_at' => now(),
                ]);

            Log::error(
                'Installment reminder dispatch failed',
                [
                    'installment_payment_id' => $payment->id,
                    'reminder_type' => $reminderType,
                    'error' => $exception->getMessage(),
                ]
            );

            $stats['failed']++;
        }
    }
}
