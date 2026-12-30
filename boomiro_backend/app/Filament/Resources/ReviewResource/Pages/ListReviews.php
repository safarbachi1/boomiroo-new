<?php

namespace App\Filament\Resources\ReviewResource\Pages;

use App\Filament\Resources\ReviewResource;
use Filament\Actions;
use Filament\Resources\Components\Tab;
use Filament\Resources\Pages\ListRecords;

class ListReviews extends ListRecords
{
    protected static string $resource = ReviewResource::class;

    protected function getHeaderActions(): array
    {
        return [
        ];
    }
    public function getTabs(): array
    {
        return [
            'all' => Tab::make('همه')->label('همه نظرات'),

            'accommodations' => Tab::make('اقامتگاه‌ها')
                ->label('نظرات اقامتگاه‌ها')
                ->modifyQueryUsing(function ($query) {
                    $query->where('reviewable_type', \App\Models\Accommodation::class);
                })
                ->icon('heroicon-o-home'),

            'tours' => Tab::make('تور‌ها')
                ->label('نظرات تورها')
                ->modifyQueryUsing(function ($query) {
                    $query->where('reviewable_type', \App\Models\Tour::class);
                })
                ->icon('heroicon-o-map'),
        ];
    }
}
