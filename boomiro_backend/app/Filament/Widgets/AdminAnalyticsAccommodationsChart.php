<?php

namespace App\Filament\Widgets;

class AdminAnalyticsAccommodationsChart extends AdminAnalyticsBarChart
{
    protected static ?string $heading = 'روند ثبت اقامتگاه‌ها';

    protected static ?int $sort = 2;

    protected function getEntity(): string
    {
        return 'accommodations';
    }

    protected function getDatasetLabel(): string
    {
        return 'اقامتگاه ثبت شده';
    }
}





