<?php

namespace App\Filament\Pages;

use App\Filament\Widgets\AdminReservationStatusDonut;
use App\Filament\Widgets\AdminReservationsTrendChart;
use App\Filament\Widgets\AdminRevenueTrendChart;
use App\Filament\Widgets\AdminSnapshotStats;
use App\Filament\Widgets\AdminUserTypeDistribution;
use Filament\Actions\Action;
use Filament\Actions\Concerns\InteractsWithActions;
use Filament\Actions\Contracts\HasActions;
use Filament\Forms\Concerns\InteractsWithForms;

class Dashboard extends \Filament\Pages\Dashboard implements HasActions
{
    use InteractsWithActions;
    use InteractsWithForms;

    public function getColumns(): int|string|array
    {
        return [
            'sm' => 1,
            'lg' => 2,
            '2xl' => 3,
        ];
    }

    public function getWidgets(): array
    {
        return [
            AdminSnapshotStats::class,
            AdminReservationsTrendChart::class,
            AdminRevenueTrendChart::class,
            AdminReservationStatusDonut::class,
            AdminUserTypeDistribution::class,
        ];
    }

    protected function getHeaderActions(): array
    {
        return [
            Action::make('analytics')
                ->label('گزارش تحلیلی')
                ->icon('heroicon-o-presentation-chart-bar')
                ->url(AdminAnalytics::getUrl())
                ->color('primary')
                ->outlined(),
        ];
    }
}