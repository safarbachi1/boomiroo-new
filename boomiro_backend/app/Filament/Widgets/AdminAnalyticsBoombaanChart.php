<?php

namespace App\Filament\Widgets;

class AdminAnalyticsBoombaanChart extends AdminAnalyticsBarChart
{
    protected static ?string $heading = 'روند جذب بوم‌بان‌ها';

    protected static ?int $sort = 5;

    protected static string $accentColor = '#ffa200';

    protected function getEntity(): string
    {
        return 'boombaan';
    }

    protected function getDatasetLabel(): string
    {
        return 'بوم‌بان جدید';
    }
}





