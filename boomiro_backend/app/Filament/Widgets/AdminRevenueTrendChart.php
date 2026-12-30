<?php

namespace App\Filament\Widgets;

use App\Services\Dashboard\AdminDashboardService;
use Filament\Widgets\LineChartWidget;

class AdminRevenueTrendChart extends LineChartWidget
{
    protected static ?string $heading = 'روند درآمدی ۱۲ ماه گذشته';

    protected static ?int $sort = 3;

    protected int|string|array $columnSpan = 'full';

    protected static ?string $maxHeight = '360px';

    protected function getData(): array
    {
        $trend = app(AdminDashboardService::class)->getRevenueTrend();

        return [
            'labels' => $trend['labels'],
            'datasets' => [
                [
                    'label' => 'درآمد اقامتگاه (تومان)',
                    'data' => $trend['accommodation'],
                    'borderColor' => '#0ea5e9',
                    'backgroundColor' => 'rgba(14, 165, 233, 0.15)',
                    'pointBackgroundColor' => '#0284c7',
                    'pointBorderColor' => '#ffffff',
                    'tension' => 0.35,
                    'fill' => true,
                ],
                [
                    'label' => 'درآمد تور (تومان)',
                    'data' => $trend['tour'],
                    'borderColor' => '#f97316',
                    'backgroundColor' => 'rgba(249, 115, 22, 0.18)',
                    'pointBackgroundColor' => '#ea580c',
                    'pointBorderColor' => '#ffffff',
                    'tension' => 0.35,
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


