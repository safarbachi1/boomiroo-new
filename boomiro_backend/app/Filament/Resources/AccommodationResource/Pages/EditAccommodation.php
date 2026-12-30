<?php

namespace App\Filament\Resources\AccommodationResource\Pages;

use App\Filament\Resources\AccommodationResource;
use Filament\Actions;
use Filament\Resources\Pages\EditRecord;
use Illuminate\Database\Eloquent\Model;

class EditAccommodation extends EditRecord
{
    protected static string $resource = AccommodationResource::class;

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

            // 🟩 درج لوگو روی عکس اصلی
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

            // 🟨 درج لوگو روی عکس‌های فرعی Repeater
            if (!empty($data['images']) && is_array($data['images'])) {
                foreach ($data['images'] as $imageData) {
                    if (!empty($imageData['image'])) {
                        $childImagePath = public_path('storage/' . $imageData['image']);

                        if (file_exists($childImagePath)) {
                            $childImage = $manager->read($childImagePath);
                            $logo = $manager->read($logoPath);
                            dd($childImagePath);

                            $logoWidth = intval($childImage->width() * 0.15);
                            $logo->scaleDown(width: $logoWidth);

                            $childImage->place($logo, 'bottom-left', 10, 10);
                            $childImage->save($childImagePath);
                        }
                    }
                }
            }
        } catch (\Exception $e) {
            logger()->error('خطا در درج لوگو: ' . $e->getMessage());
        }

        return $record;
    }
}
