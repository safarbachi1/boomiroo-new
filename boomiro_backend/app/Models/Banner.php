<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

class Banner extends Model
{
    protected $fillable = [
        'title',
        'description',
        'image_desktop',
        'image_mobile',
        'type',
        'link',
        'position',
        'trip_type',
        'is_active'
    ];

    public function targets()
    {
        return $this->hasMany(BannerTarget::class);
    }
    protected static function booted()
    {
        static::saved(fn() => static::flushBannerCache());
        static::deleted(fn() => static::flushBannerCache());
    }

    public static function flushBannerCache()
    {
        Cache::flush(); 
    }
}
