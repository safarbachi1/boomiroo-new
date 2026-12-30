<?php

namespace App\Filament\Widgets;

class AdminAnalyticsInstallmentsChart extends AdminAnalyticsBarChart
{
    protected static ?string $heading = 'درخواست‌های اقساطی';

    protected static ?int $sort = 7;

    protected static string $accentColor = '#ffa200';

    protected function getEntity(): string
    {
        return 'installment_requests';
    }

    protected function getDatasetLabel(): string
    {
        return 'درخواست اقساطی';
    }
}


