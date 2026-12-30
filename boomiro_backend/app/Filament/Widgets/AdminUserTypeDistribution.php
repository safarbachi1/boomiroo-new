<?php

namespace App\Filament\Widgets;

use App\Services\Dashboard\AdminDashboardService;
use Filament\Widgets\ChartWidget;

class AdminUserTypeDistribution extends ChartWidget
{
    protected static ?string $heading = 'ترکیب کاربران فعال';

    protected static ?int $sort = 5;

    protected int|string|array $columnSpan = ['md' => 1, 'xl' => 1];
    protected static ?string $maxHeight = '360px';

    protected function getData(): array
    {
        $distribution = app(AdminDashboardService::class)->getUserTypeDistribution();

        return [
            'labels' => $distribution['labels'],
            'datasets' => [
                [
                    'label' => 'تعداد کاربران',
                    'data' => $distribution['data'],
                    'backgroundColor' => [
                        'rgba(21, 157, 155, 0.8)',  // سبز آبی اصلی
                        'rgba(59, 130, 246, 0.8)',   // آبی آسمانی
                        'rgba(245, 158, 11, 0.8)',   // نارنجی طلایی
                        'rgba(139, 92, 246, 0.8)',   // بنفش ملایم
                    ],
                    'borderRadius' => 12,
                    'maxBarThickness' => 28,
                ],
            ],
        ];
    }

    protected function getType(): string
    {
        return 'bar';
    }

    protected function getOptions(): array
    {
        return [
            'plugins' => [
                'legend' => [
                    'display' => false,
                ],
            ],
            'scales' => [
                'y' => [
                    'ticks' => [
                        'stepSize' => 1,
                    ],
                ],
                'x' => [
                    'ticks' => [
                        'font' => [
                            'family' => 'EstedadFD',
                        ],
                    ],
                ],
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


