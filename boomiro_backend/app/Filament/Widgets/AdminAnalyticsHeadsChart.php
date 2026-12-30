<?php

namespace App\Filament\Widgets;

class AdminAnalyticsHeadsChart extends AdminAnalyticsBarChart
{
    protected static ?string $heading = 'روند توسعه سرشاخه‌ها';

    protected static ?int $sort = 6;

    protected function getEntity(): string
    {
        return 'heads';
    }

    protected function getDatasetLabel(): string
    {
        return 'سرشاخه جدید';
    }
}





