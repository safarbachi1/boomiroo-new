<?php

namespace App\Filament\Resources\TourResource\Pages;

use App\Filament\Resources\TourResource;
use Filament\Actions;
use Filament\Facades\Filament;
use Filament\Resources\Pages\CreateRecord;
use Illuminate\Database\Eloquent\Model;

class CreateTour extends CreateRecord
{
    protected static string $resource = TourResource::class;
   
    protected function getRedirectUrl(): string
    {
        return $this->getResource()::getUrl('index');
    }
    protected function handleRecordCreation(array $data): Model
    {
        $record = new ($this->getModel())($data);

        if (
            static::getResource()::isScopedToTenant() &&
            ($tenant = Filament::getTenant())
        ) {
            return $this->associateRecordWithTenant($record, $tenant);
        }

        $record->save();

        if (!empty($data['main_images'])) {
            try {
                $imagePath = public_path('storage/' . $data['main_images']);
                $logoPath = public_path('logoMerge.png');
        
                if (file_exists($imagePath) && file_exists($logoPath)) {
                    $manager = \Intervention\Image\ImageManager::gd();
        
                    $image = $manager->read($imagePath);
        
                    $logo = $manager->read($logoPath);
        
                    $logoWidth = intval($image->width() * 0.15);
                    $logo->scaleDown(width: $logoWidth);
                    $image->place($logo, 'bottom-left', 10, 10);
        
                    $image->save($imagePath);
                }
            } catch (\Exception $e) {
                logger()->error('خطا در درج لوگو: ' . $e->getMessage());
            }
        }
        
        return $record;
    }


    protected function afterCreate(): void
    {
        try {
            \App\Events\ListingCreated::dispatch($this->record);
        } catch (\Throwable $notificationException) {
            \Illuminate\Support\Facades\Log::error(
                'ListingCreated notification dispatch failed after tour creation',
                [
                    'tour_id' => $this->record?->id,
                    'error' => $notificationException->getMessage(),
                ]
            );
        }
    }
}
