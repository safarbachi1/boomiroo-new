<?php

namespace App\Filament\Widgets;

use App\Services\RedisPageViewService;
use Filament\Widgets\ChartWidget;

class ViewsDailyLineChart extends ChartWidget
{
	protected static ?string $heading = 'روند ۳۰ روزه بازدید';
	protected static ?string $pollingInterval = '30s';

	protected function getData(): array
	{
		$views = app(RedisPageViewService::class);
		$series = $views->getDailySeries('views:daily:total', 30);

		return [
			'datasets' => [
				[
					'label' => 'بازدید',
					'data' => array_values($series),
					'borderColor' => '#3b82f6',
					'backgroundColor' => 'rgba(59,130,246,0.2)',
					'tension' => 0.3,
					'fill' => true,
				],
			],
			'labels' => array_map(function ($key) {
				return verta(\Carbon\Carbon::createFromFormat('Ymd', $key))->format('%d %B %Y');
			}, array_keys($series)),
		];
	}

	protected function getType(): string
	{
		return 'line';
	}
}




