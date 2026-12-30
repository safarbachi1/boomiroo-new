<?php

namespace App\Filament\Widgets;

use App\Services\Dashboard\AdminDashboardService;
use Filament\Widgets\PieChartWidget;

class AdminReservationStatusDonut extends PieChartWidget
{
    protected static ?string $heading = 'سهم وضعیت رزروها';

    protected static ?int $sort = 2;

    protected int|string|array $columnSpan = ['md' => 1, 'xl' => 2];
    protected static ?string $maxHeight = '360px';

    protected function getData(): array
    {
        $data = app(AdminDashboardService::class)->getReservationStatusBreakdown();

        $palette = [
            '#22c55e', '#eab308', '#6366f1', '#ef4444', '#0ea5e9', '#f97316', '#14b8a6', '#8b5cf6', '#f472b6', '#64748b', '#16a34a', '#fb7185',
        ];

        return [
            'labels' => $data['labels'],
            'datasets' => [
                [
                    'label' => 'اقامتگاه',
                    'data' => $data['accommodation'],
                    'backgroundColor' => $palette,
                    'borderColor' => '#ffffff',
                    'borderWidth' => 2,
                ],
                [
                    'label' => 'تور',
                    'data' => $data['tour'],
                    'backgroundColor' => array_reverse($palette),
                    'borderColor' => '#ffffff',
                    'borderWidth' => 2,
                ],
            ],
        ];
    }

    protected function getOptions(): array
    {
        return [
            'plugins' => [
                'legend' => [
                    'position' => 'bottom',
                    'labels' => [
                        'font' => [
                            'family' => 'EstedadFD',
                        ],
                    ],
                ],
            ],
        ];
    }

    protected function getType(): string
    {
        return 'doughnut';
    }

    protected function getExtraAttributes(): array
    {
        return [
            'class' => 'dashboard-chart-card rounded-3xl border border-primary-100 bg-white/95 p-4 shadow-lg backdrop-blur',
        ];
    }
}


