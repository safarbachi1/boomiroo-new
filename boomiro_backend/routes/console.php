<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote')->hourly();


Artisan::command(
    'boomiro:send-reservation-reminders {--scope=all} {--dry-run}',
    function () {
        $scope = (string) $this->option('scope');

        if (! in_array($scope, ['all', 'tours', 'accommodations'], true)) {
            $this->error(
                'Invalid --scope. Use all, tours or accommodations.'
            );

            return 1;
        }

        $stats = app(\App\Services\ReservationReminderService::class)
            ->run(
                scope: $scope,
                dryRun: (bool) $this->option('dry-run')
            );

        foreach ($stats as $key => $value) {
            $this->line(
                $key . ': ' .
                (is_bool($value) ? ($value ? 'true' : 'false') : $value)
            );
        }

        return 0;
    }
)->purpose('Send idempotent reservation reminders to travelers and providers');


/*
|--------------------------------------------------------------------------
| Boomiro reservation reminders
|--------------------------------------------------------------------------
|
| Tours:
|   Exact departure time exists, so check every 30 minutes.
|
| Accommodations:
|   checkin is DATE-only, so send calendar-day 48h/24h reminders
|   during a daytime window in the application timezone (Asia/Tehran).
|
*/

Schedule::command(
    'boomiro:send-reservation-reminders --scope=tours'
)
    ->everyThirtyMinutes()
    ->withoutOverlapping(15);

Schedule::command(
    'boomiro:send-reservation-reminders --scope=accommodations'
)
    ->everyThirtyMinutes()
    ->between('10:00', '11:59')
    ->withoutOverlapping(15);



/*
|--------------------------------------------------------------------------
| Boomiro installment reminders
|--------------------------------------------------------------------------
|
| Runs repeatedly inside a daytime window.
| Unique DB claims prevent duplicate SMS.
|
*/

Artisan::command(
    'boomiro:send-installment-reminders {--dry-run}',
    function () {
        $stats = app(
            \App\Services\InstallmentReminderService::class
        )->run(
            dryRun: (bool) $this->option('dry-run')
        );

        foreach ($stats as $key => $value) {
            $this->line(
                $key . ': ' .
                (
                    is_bool($value)
                        ? ($value ? 'true' : 'false')
                        : $value
                )
            );
        }

        return 0;
    }
)->purpose(
    'Send idempotent installment due-date reminders'
);

Schedule::command(
    'boomiro:send-installment-reminders'
)
    ->everyThirtyMinutes()
    ->between('10:00', '11:59')
    ->withoutOverlapping(15);

\Illuminate\Support\Facades\Schedule::command('images:convert-webp --limit=300')->everyFiveMinutes()->withoutOverlapping();
