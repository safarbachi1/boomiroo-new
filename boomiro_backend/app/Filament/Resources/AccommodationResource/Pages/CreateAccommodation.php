<?php

namespace App\Filament\Resources\AccommodationResource\Pages;

use App\Filament\Resources\AccommodationResource;
use Filament\Actions;
use Filament\Facades\Filament;
use Filament\Resources\Pages\CreateRecord;
use Illuminate\Database\Eloquent\Model;

class CreateAccommodation extends CreateRecord
{
    protected static string $resource = AccommodationResource::class;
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
        
                    // خواندن عکس اصلی
                    $image = $manager->read($imagePath);
        
                    // خواندن لوگو
                    $logo = $manager->read($logoPath);
        
                    // مقیاس‌دهی لوگو به حدود 15٪ از عرض تصویر اصلی
                    $logoWidth = intval($image->width() * 0.15);
                    $logo->scaleDown(width: $logoWidth);
        
                    // اعمال شفافیت دلخواه (اختیاری)
                    // $logo->opacity(80); // عدد بین 0 تا 100 (مثلاً 80٪ واضح)
        
                    // جای‌گذاری لوگو در پایین چپ با فاصله 10px
                    $image->place($logo, 'bottom-left', 10, 10);
        
                    // ذخیره
                    $image->save($imagePath);
                }
            } catch (\Exception $e) {
                logger()->error('خطا در درج لوگو: ' . $e->getMessage());
            }
        }
        
        return $record;
    }
}
