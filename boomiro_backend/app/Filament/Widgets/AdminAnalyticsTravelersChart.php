<?php

namespace App\Filament\Widgets;

class AdminAnalyticsTravelersChart extends AdminAnalyticsBarChart
{
    protected static ?string $heading = 'روند رشد مسافران';

    protected static ?int $sort = 4;

    protected function getEntity(): string
    {
        return 'travelers';
    }

    protected function getDatasetLabel(): string
    {
        return 'مسافران جدید';
    }
}





