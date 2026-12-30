<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Intervention\Image\ImageManager;

class TourImage extends Model
{
    protected $fillable = [
        'tour_id',
        'image_path',
        'title',
        'order'
    ];

    public function tour()
    {
        return $this->belongsTo(Tour::class);
    }
    public function getImagePathUrlAttribute()
    {
        return asset('storage/' . $this->image_path);
    }
    protected static function booted()
    {
        static::created(function ($image) {
            self::addLogoToImage($image->image_path);
        });

        static::updated(function ($image) {
            self::addLogoToImage($image->image_path);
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
