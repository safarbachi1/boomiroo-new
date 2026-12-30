<?php

namespace App\Filament\Pages;

use Filament\Pages\Page;

class ViewsDashboard extends Page
{
	protected static ?string $navigationIcon = 'heroicon-o-chart-bar';
	protected static ?string $navigationLabel = 'داشبورد آمار بازدید ها';
    protected static ?string $navigationGroup = 'گزارش‌ها';
	protected static ?string $title = '';
	protected static ?int $navigationSort = 10;
	protected static string $view = 'filament.pages.views-dashboard';
}




