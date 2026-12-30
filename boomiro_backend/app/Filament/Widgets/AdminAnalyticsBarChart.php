<?php

namespace App\Filament\Widgets;

use App\Services\Dashboard\AdminDashboardService;
use Filament\Widgets\BarChartWidget;

abstract class AdminAnalyticsBarChart extends BarChartWidget
{
    public array $filters = [
        'interval' => 'monthly',
        'status' => 'all',
        'province_id' => null,
        'province_label' => 'تمام استان‌ها',
    ];

    protected static string $accentColor = '#159d9b';

    protected static ?string $maxHeight = '360px';

    protected int|string|array $columnSpan = [
        'default' => 1,
        'md' => 2,
        'xl' => 2,
    ];

    abstract protected function getEntity(): string;

    abstract protected function getDatasetLabel(): string;

    protected function getBarColor(): string
    {
        return static::$accentColor;
    }

    protected function getCardAccentColor(): string
    {
        return static::$accentColor;
    }

    public function getHeading(): ?string
    {
        return static::$heading;
    }

    public function getDescription(): ?string
    {
        $intervalLabel = match ($this->filters['interval'] ?? 'monthly') {
            'weekly' => 'نمای هفتگی',
            'yearly' => 'نمای سالانه',
            default => 'نمای ماهانه',
        };

        $statusLabel = match ($this->filters['status'] ?? 'all') {
            'active' => 'موارد فعال',
            'inactive' => 'موارد غیرفعال',
            default => 'همه وضعیت‌ها',
        };

        $provinceLabel = $this->filters['province_label'] ?? 'تمام استان‌ها';

        return implode(' · ', array_filter([$intervalLabel, $statusLabel, $provinceLabel]));
    }

    protected function getData(): array
    {
        $filters = array_merge([
            'interval' => 'monthly',
            'status' => 'all',
            'province_id' => null,
        ], $this->filters ?? []);

        $service = app(AdminDashboardService::class);
        $provinceId = $filters['province_id'] ?? null;
        $provinceId = $provinceId === '' ? null : $provinceId;

        $series = $service->getEntitySeries(
            $this->getEntity(),
            $filters['interval'],
            null,
            $provinceId ? (int) $provinceId : null,
            $filters['status']
        );

        return [
            'datasets' => [
                [
                    'label' => $this->getDatasetLabel(),
                    'data' => $series['data'],
                    'backgroundColor' => $this->getBarColor(),
                    'hoverBackgroundColor' => $this->getBarColor(),
                    'borderRadius' => 12,
                    'maxBarThickness' => 36,
                ],
            ],
            'labels' => $series['labels'],
        ];
    }

    protected function getOptions(): array
    {
        return [
            'plugins' => [
                'legend' => [
                    'display' => false,
                ],
                'tooltip' => [
                    'backgroundColor' => 'rgba(15, 122, 117, 0.85)',
                    'titleColor' => '#ffffff',
                    'bodyColor' => '#f8fafc',
                    'borderColor' => 'rgba(21, 157, 155, 0.45)',
                    'borderWidth' => 1,
                ],
            ],
            'scales' => [
                'y' => [
                    'ticks' => [
                        'precision' => 0,
                        'color' => '#475569',
                        'font' => [
                            'family' => 'EstedadFD',
                        ],
                    ],
                    'grid' => [
                        'color' => 'rgba(148, 163, 184, 0.2)',
                    ],
                ],
                'x' => [
                    'ticks' => [
                        'color' => '#475569',
                        'font' => [
                            'family' => 'EstedadFD',
                        ],
                    ],
                    'grid' => [
                        'display' => false,
                    ],
                ],
            ],
        ];
    }

    protected function getExtraAttributes(): array
    {
        return [
            'class' => 'rounded-[28px] border border-white/20 bg-white/90 p-6 shadow-xl ring-1 ring-white/30 backdrop-blur dark:border-slate-700/60 dark:bg-slate-900/75 dark:ring-slate-700/40',
            'style' => 'background:' . $this->buildCardGradient($this->getCardAccentColor()) . ';',
        ];
    }

    protected function buildCardGradient(string $hexColor): string
    {
        [$r, $g, $b] = $this->hexToRgb($hexColor);

        return sprintf(
            'linear-gradient(135deg, rgba(%1$d, %2$d, %3$d, 0.18) 0%%, rgba(255, 255, 255, 0.85) 52%%, rgba(%1$d, %2$d, %3$d, 0.12) 100%%)',
            $r,
            $g,
            $b
        );
    }

    protected function hexToRgb(string $hexColor): array
    {
        $hex = ltrim($hexColor, '#');

        if (strlen($hex) === 3) {
            $hex = sprintf('%1$s%1$s%2$s%2$s%3$s%3$s', $hex[0], $hex[1], $hex[2]);
        }

        $int = hexdec($hex);

        return [
            ($int >> 16) & 255,
            ($int >> 8) & 255,
            $int & 255,
        ];
    }
}


