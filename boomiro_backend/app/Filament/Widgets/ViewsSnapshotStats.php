<?php

namespace App\Filament\Widgets;

use App\Services\RedisPageViewService;
use Filament\Widgets\StatsOverviewWidget as BaseWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;

class ViewsSnapshotStats extends BaseWidget
{
	protected static ?string $pollingInterval = '30s';

	protected function getStats(): array
	{
		$views = app(RedisPageViewService::class);
		$today = now()->format('Ymd');
		$yesterday = now()->subDay()->format('Ymd');

		$total = $views->getByKey('views:total');
		$todayTotal = $views->getByKey("views:daily:total:{$today}");
		$yesterdayTotal = $views->getByKey("views:daily:total:{$yesterday}");
		$weekly = collect(range(0, 6))
			->map(fn($d) => $views->getByKey('views:daily:total:' . now()->subDays($d)->format('Ymd')))
			->sum();

		$growthDaily = $yesterdayTotal > 0 ? round((($todayTotal - $yesterdayTotal) / max(1, $yesterdayTotal)) * 100, 2) : 0;

		$weekAgo = collect(range(7, 13))
			->map(fn($d) => $views->getByKey('views:daily:total:' . now()->subDays($d)->format('Ymd')))
			->sum();
		$growthWeekly = $weekAgo > 0 ? round((($weekly - $weekAgo) / max(1, $weekAgo)) * 100, 2) : 0;

		$homeViews = $views->getByKey($views->keyForPage('home'));

		return [
			Stat::make('کل بازدیدها', number_format($total))
				->icon('heroicon-o-globe-alt')
				->color('primary'),
			Stat::make('امروز', number_format($todayTotal))
				->description(($growthDaily >= 0 ? '+' : '') . $growthDaily . '% نسبت به دیروز')
				->icon('heroicon-o-arrow-trending-up')
				->color($growthDaily >= 0 ? 'success' : 'danger'),
			Stat::make('این هفته', number_format($weekly))
				->description(($growthWeekly >= 0 ? '+' : '') . $growthWeekly . '% نسبت به هفته قبل')
				->icon('heroicon-o-calendar-days')
				->color($growthWeekly >= 0 ? 'success' : 'danger'),
			Stat::make('صفحه اصلی', number_format($homeViews))
				->icon('heroicon-o-home-modern')
				->color('warning'),
		];
	}
}




