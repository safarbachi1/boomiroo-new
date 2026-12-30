<?php

namespace App\Filament\Widgets;

use App\Services\Dashboard\AdminDashboardService;
use Filament\Widgets\StatsOverviewWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;
use Illuminate\Support\Facades\Auth;

class AdminSnapshotStats extends StatsOverviewWidget
{
    protected ?string $heading = '';
    protected static ?int $sort = 1;
    protected int|string|array $columnSpan = 'full';

    protected function getStats(): array
    {
        $user = Auth::user();
        $service = app(AdminDashboardService::class);
        $metrics = $service->getSnapshotMetrics($user);
        $insights = $service->getSnapshotInsights($user);

        return [
            $this->makeStat('اقامتگاه', $metrics['accommodations'], 'heroicon-o-home-modern', 'primary', null, $insights['accommodations'] ?? []),
            $this->makeStat('تور', $metrics['tours'], 'heroicon-o-map', 'secondary', null, $insights['tours'] ?? []),
            $this->makeStat('مسافر', $metrics['travelers'], 'heroicon-o-user-group', 'success', null, $insights['travelers'] ?? []),
            $this->makeStat('سرشاخه', $metrics['heads'], 'heroicon-o-rectangle-group', 'gray', null, $insights['heads'] ?? []),
            $this->makeStat('بوم بان', $metrics['boombaan'], 'heroicon-o-building-office-2', 'warning', null, $insights['boombaan'] ?? []),
            $this->makeStat('تور لیدر', $metrics['tour_leaders'], 'heroicon-o-user-circle', 'primary', null, $insights['tour_leaders'] ?? []),
            $this->makeStat(
                'نوع اتاق',
                $metrics['room_types'],
                'heroicon-o-square-3-stack-3d',
                'secondary',
                'اتاق مشابه: ' . number_format($metrics['rooms_total']),
                $insights['room_types'] ?? []
            ),
            $this->makeStat(
                'درآمد کل',
                $this->formatCurrency($metrics['total_revenue'] ?? 0),
                'heroicon-o-banknotes',
                'success',
                null,
                $insights['total_revenue'] ?? []
            ),
        ];
    }

    protected function getColumns(): int
    {
        return 4;
    }

    private function makeStat(string $label, int|string $value, string $icon, string $color, ?string $description = null, array $insight = []): Stat
    {
        $stat = Stat::make($label, $this->formatValue($value))
            ->icon($icon)
            ->color($color)
            ->extraAttributes($this->buildCardAttributes($color));

        if ($descriptionText = $this->buildDescription($description, $insight)) {
            $stat = $stat->description($descriptionText);
        }

        if (isset($insight['direction'])) {
            $stat = $stat
                ->descriptionIcon($insight['direction'] === 'up' ? 'heroicon-m-arrow-trending-up' : 'heroicon-m-arrow-trending-down')
                ->descriptionColor($insight['direction'] === 'up' ? 'success' : 'danger');
        }

        return $stat;
    }

    private function formatCurrency(int $amount): string
    {
        return number_format($amount) . ' تومان';
    }

    private function formatValue(int|string $value): string
    {
        return is_numeric($value)
            ? number_format((float) $value)
            : (string) $value;
    }

    private function buildDescription(?string $description, array $insight): ?string
    {
        if (! isset($insight['percentage'])) {
            return $description;
        }

        $directionLabel = $insight['direction'] === 'up' ? 'افزایش' : 'کاهش';
        $percentage = number_format(abs((float) $insight['percentage']), 1);

        $trendText = $directionLabel . ' ' . $percentage . '% نسبت به ماه قبل';

        if ($description) {
            return $trendText . ' · ' . $description;
        }

        return $trendText;
    }

    private function buildCardAttributes(string $accent): array
    {
        $colorMap = [
            'primary' => [
                'main' => 'var(--chat--color-primary, #159d9b)',
                'light' => 'var(--chat--color-background-xlight, #e0f7f7)',
                'dark' => 'var(--chat--color-primary-shade-100, #117b7a)',
            ],
            'secondary' => [
                'main' => 'var(--chat--message--user--background, #ffa200)',
                'light' => 'rgba(255, 162, 0, 0.12)',
                'dark' => 'var(--chat--message--user--border, #9f6707)',
            ],
            'success' => [
                'main' => '#10b981',
                'light' => 'rgba(16, 185, 129, 0.12)',
                'dark' => '#059669',
            ],
            'warning' => [
                'main' => '#f59e0b',
                'light' => 'rgba(245, 158, 11, 0.12)',
                'dark' => '#d97706',
            ],
            'gray' => [
                'main' => '#6b7280',
                'light' => 'rgba(107, 114, 128, 0.12)',
                'dark' => '#4b5563',
            ],
        ];

        $colors = $colorMap[$accent] ?? $colorMap['primary'];

        return [
            'class' => 'dashboard-stat-card group relative overflow-hidden rounded-2xl border-0 p-6 shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-1',
            'data-accent' => $accent,
            'style' => "border-left: 4px solid {$colors['main']}; --stat-tint: {$colors['light']}; --stat-accent: {$colors['main']}; --stat-accent-dark: {$colors['dark']};",
        ];
    }

    private function formatSparkline(array $values): array
    {
        return $values === [] ? [] : array_map(fn ($point): int => (int) round((float) $point), $values);
    }
}