<?php

namespace App\Filament\Widgets;

use App\Services\RedisPageViewService;
use Filament\Widgets\ChartWidget;

class ViewsBreakdownBarChart extends ChartWidget
{
	protected static ?string $heading = 'تقسیم‌بندی بازدیدها';
	protected static ?string $pollingInterval = '30s';

	protected function getData(): array
	{
		$views = app(RedisPageViewService::class);
		$home = $views->getByKey($views->keyForPage('home'));
		$searchStay = $views->getByKey($views->keyForSearchStay());
		$searchTour = $views->getByKey($views->keyForSearchTour());
		$landingStay = $views->sumZset($views->keyForTopStays());
		$landingTour = $views->sumZset($views->keyForTopTours());

		$labels = ['خانه', 'سرچ اقامتگاه', 'سرچ تور', 'لندینگ اقامتگاه', 'لندینگ تور'];
		$data = [$home, $searchStay, $searchTour, $landingStay, $landingTour];

		return [
			'datasets' => [
				[
					'label' => 'بازدید',
					'data' => $data,
					'backgroundColor' => ['#22c55e','#3b82f6','#f59e0b','#ef4444','#8b5cf6'],
				],
			],
			'labels' => $labels,
		];
	}

	protected function getType(): string
	{
		return 'bar';
	}
}




