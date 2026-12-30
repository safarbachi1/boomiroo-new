<?php

namespace App\Filament\Resources\TourResource\Pages;

use App\Filament\Resources\TourResource;
use Filament\Actions;
use Filament\Resources\Pages\EditRecord;
use Illuminate\Database\Eloquent\Model;

class EditTour extends EditRecord
{
    protected static string $resource = TourResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\DeleteAction::make(),
        ];
    }
    protected function handleRecordUpdate(Model $record, array $data): Model
    {
        $record->update($data);

        try {
            $logoPath = public_path('logoMerge.png');

            if (!file_exists($logoPath)) {
                throw new \Exception('فایل لوگو پیدا نشد.');
            }

            $manager = \Intervention\Image\ImageManager::gd();

            if (!empty($data['main_images'])) {
                $mainImagePath = public_path('storage/' . $data['main_images']);

                if (file_exists($mainImagePath)) {
                    $mainImage = $manager->read($mainImagePath);
                    $logo = $manager->read($logoPath);

                    $logoWidth = intval($mainImage->width() * 0.15);
                    $logo->scaleDown(width: $logoWidth);

                    $mainImage->place($logo, 'bottom-left', 10, 10);
                    $mainImage->save($mainImagePath);
                }
            }

        } catch (\Exception $e) {
            logger()->error('خطا در درج لوگو: ' . $e->getMessage());
        }

        return $record;
    }
    
}
