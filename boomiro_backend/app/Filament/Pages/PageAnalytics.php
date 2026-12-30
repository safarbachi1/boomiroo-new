<?php

namespace App\Filament\Pages;

use Filament\Pages\Page;
use Spatie\Analytics\Facades\Analytics;
use Spatie\Analytics\Period;

class PageAnalytics extends Page
{
    protected static ?string $navigationIcon = 'heroicon-o-chart-bar';
    protected static string $view = 'filament.pages.page-analytics';
    protected static ?string $navigationLabel = 'آمار بازدید صفحات';
    protected static ?string $title = 'آمار بازدید صفحات';
    public static function canAccess(): bool
    {
        // return Auth::user()->hasRole('super_admin') || Auth::user()->hasRole('head');
        return false;
    }
    public function getViewData(): array
    {
        $pages = Analytics::fetchMostVisitedPages(Period::days(30));

        return [
            'pages' => $pages,
        ];
    }
}

