<?php

namespace App\Filament\Widgets;

class AdminAnalyticsToursChart extends AdminAnalyticsBarChart
{
    protected static ?string $heading = 'روند ثبت تورها';

    protected static ?int $sort = 3;

    protected static string $accentColor = '#ffa200';

    protected function getEntity(): string
    {
        return 'tours';
    }

    protected function getDatasetLabel(): string
    {
        return 'تور ثبت شده';
    }
}





