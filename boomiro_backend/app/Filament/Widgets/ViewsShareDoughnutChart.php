<?php

namespace App\Filament\Widgets;

use App\Services\RedisPageViewService;
use Filament\Widgets\ChartWidget;

class ViewsShareDoughnutChart extends ChartWidget
{
	protected static ?string $heading = 'سهم بازدیدها';
	protected static ?string $pollingInterval = '30s';
	protected static ?int $sort = 3;
	protected static ?string $maxHeight = '360px';
    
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
					'data' => $data,
					'backgroundColor' => ['#22c55e','#3b82f6','#f59e0b','#ef4444','#8b5cf6'],
				],
			],
			'labels' => $labels,
		];
	}

	protected function getType(): string
	{
		return 'doughnut';
	}
}




