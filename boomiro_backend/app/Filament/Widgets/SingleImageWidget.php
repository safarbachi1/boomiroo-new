<?php

namespace App\Filament\Widgets;

use Filament\Widgets\Widget;

class SingleImageWidget extends Widget
{
    protected static string $view = 'filament.widgets.single-image-widget';
    
    // ویجت را در قسمت بالای داشبورد نمایش می‌دهد
    protected static ?int $sort = 51;
    
    // عرض ویجت را مشخص می‌کند (تمام عرض)
    protected int | string | array $columnSpan = 'full';
} 