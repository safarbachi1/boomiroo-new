<?php

namespace App\Filament\Widgets;

use Filament\Widgets\Widget;

class SloganImagesWidget extends Widget
{
    protected static string $view = 'filament.widgets.slogan-images-widget';
    
    // ویجت را در قسمت بالای داشبورد نمایش می‌دهد
    protected static ?int $sort = 50;
    
    // عرض ویجت را مشخص می‌کند (تمام عرض)
    protected int | string | array $columnSpan = 'full';
} 