<?php

namespace App\Filament\Widgets;

use App\Services\Dashboard\AdminDashboardService;
use Filament\Widgets\LineChartWidget;

class AdminReservationsTrendChart extends LineChartWidget
{
    protected static ?string $heading = 'روند رزروها در ۱۲ ماه اخیر';

    protected static ?int $sort = 2;

    protected int|string|array $columnSpan = 'full';

    protected static ?string $maxHeight = '360px';

    protected function getData(): array
    {
        $trend = app(AdminDashboardService::class)->getReservationsTrend();

        return [
            'labels' => $trend['labels'],
            'datasets' => [
                [
                    'label' => 'رزرو اقامتگاه',
                    'data' => $trend['accommodation'],
                    'borderColor' => '#159d9b',
                    'backgroundColor' => 'rgba(21, 157, 155, 0.25)',
                    'pointBackgroundColor' => '#117b7a',
                    'pointBorderColor' => '#ffffff',
                    'tension' => 0.4,
                    'fill' => true,
                ],
                [
                    'label' => 'رزرو تور',
                    'data' => $trend['tour'],
                    'borderColor' => '#f97316',
                    'backgroundColor' => 'rgba(249, 115, 22, 0.2)',
                    'pointBackgroundColor' => '#c2410c',
                    'pointBorderColor' => '#ffffff',
                    'tension' => 0.4,
                    'fill' => true,
                ],
            ],
        ];
    }

    protected function getOptions(): array
    {
        return [
            'plugins' => [
                'legend' => [
                    'display' => true,
                    'labels' => [
                        'font' => [
                            'family' => 'EstedadFD',
                        ],
                    ],
                ],
            ],
            'scales' => [
                'y' => [
                    'ticks' => [
                        'precision' => 0,
                    ],
                ],
            ],
            'layout' => [
                'padding' => 16,
            ],
        ];
    }

    protected function getExtraAttributes(): array
    {
        return [
            'class' => 'dashboard-chart-card rounded-3xl border border-primary-100 bg-white/95 p-4 shadow-lg backdrop-blur',
        ];
    }
}

