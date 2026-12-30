<?php

namespace App\Filament\Resources\CompanionReviewResource\Pages;

use App\Filament\Resources\CompanionReviewResource;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;

class ListCompanionReviews extends ListRecords
{
    protected static string $resource = CompanionReviewResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\CreateAction::make(),
        ];
    }
}

