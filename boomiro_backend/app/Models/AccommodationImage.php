<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Intervention\Image\ImageManager;

class AccommodationImage extends Model
{
    protected $fillable = [
        'accommodation_id',
        'image',
        'title',
        'is_main',
        'order'
    ];

    protected $casts = [
        'is_main' => 'boolean'
    ];

    public function accommodation()
    {
        return $this->belongsTo(Accommodation::class);
    }
    public function getImagePathUrlAttribute()
    {
        return asset('storage/' . $this->image);
    }
    protected static function booted()
    {
        static::created(function ($image) {
            self::addLogoToImage($image->image);
        });

        static::updated(function ($image) {
            self::addLogoToImage($image->image);
        });
    }

    protected static function addLogoToImage(?string $relativePath)
    {
        if (!$relativePath) return;

        $imagePath = public_path('storage/' . $relativePath);
        $logoPath = public_path('logoMerge.png');

        if (!file_exists($imagePath) || !file_exists($logoPath)) return;

        try {
            $manager = ImageManager::gd();
            $mainImage = $manager->read($imagePath);
            $logo = $manager->read($logoPath);

            $logoWidth = intval($mainImage->width() * 0.15);
            $logo->scaleDown(width: $logoWidth);

            $mainImage->place($logo, 'bottom-left', 10, 10);
            $mainImage->save($imagePath);
        } catch (\Exception $e) {
            logger()->error('خطا در درج لوگو روی عکس فرعی: ' . $e->getMessage());
        }
    }
}
