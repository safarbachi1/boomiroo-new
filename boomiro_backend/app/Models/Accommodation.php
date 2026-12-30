<?php

namespace App\Models;

use App\Models\Location\City;
use App\Models\Location\Province;
use App\Models\Location\Village;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Foundation\Auth\User as Authenticatable;


class Accommodation extends Authenticatable
{
    protected $fillable = [
        'name',
        'address',
        'latitude',
        'longitude',
        'description',
        'standard_capacity',
        'max_capacity',
        'main_images',
        'area',
        'land_area',
        'terms_accepted',
        'type',
        'status',
        'space_type',
        'area_type',
        'permit_type',
        'ownership_type',
        'parking_count',
        'check_in_time',
        'check_out_time',
        'province_id',
        'city_id',
        'village_id',
        'permit_expiry_date',
        'permit_number',
        'boombaan_id',
        'requires_approval',
        'listing_step',
        'status_step',
        'cancel_policy'
    ];

    protected $casts = [
        'terms_accepted' => 'boolean',
        'requires_approval' => 'boolean',
    ];
    //  protected static function booted(): void
    // {
    //     static::addGlobalScope('approved_published', function (Builder $builder): void {
    //         $builder
    //             ->where('status', 1)
    //             ->where('status_step', 'published');
    //     });
    // }
    public function images(): HasMany
    {
        return $this->hasMany(AccommodationImage::class);
    }

    // متد کمکی برای دریافت تصویر اصلی
    public function getMainImageAttribute()
    {
        return $this->images()->where('is_main', true)->first()?->image_path;
    }
    public function reservations()
    {
        return $this->hasMany(AccommodationReservation::class);
    }
    
    public function province()
    {
        return $this->belongsTo(Province::class);
    }

    public function city()
    {
        return $this->belongsTo(City::class);
    }

    public function village()
    {
        return $this->belongsTo(Village::class);
    }

    public function rooms()
    {
        return $this->hasMany(Room::class);
    }

    public function ImagesRooms()
    {
        return $this->hasMany(RoomImage::class);
    }

    public function sleeping_spaces()
    {
        return $this->hasMany(SleepingSpace::class);
    }

    public function safetyFeatures()
    {
        return $this->belongsToMany(SafetyFeature::class);
    }

    public function discountRules()
    {
        return $this->hasMany(DiscountRule::class);
    }

    public function pricingCalendars()
    {
        return $this->hasMany(PricingCalendar::class);
    }

    public function attractionContents()
    {
        return $this->hasMany(AttractionContent::class);
    }
    
    public function reviews()
    {
        return $this->morphMany(Review::class, 'reviewable');
    }

    public function boombaan()
    {
        return $this->belongsTo(Passenger::class, 'boombaan_id');
    }
    public function passenger()
    {
        return $this->belongsTo(\App\Models\Passenger::class, 'boombaan_id');
    }
    public function rules()
    {
        return $this->hasMany(AccommodationRule::class);
    }
    public function facilities()
    {
        return $this->belongsToMany(Facility::class, 'accommodation_facility');
    }
    public function discounts()
    {
        return $this->hasMany(Discount::class);
    }
    public function isFavoritedBy($passenger)
    {
        if (!$passenger) return false;

        return $this->favoritedBy()
            ->where('passenger_id', $passenger->id)
            ->exists();
    }
    public function favoritedBy()
    {
        return $this->morphMany(Favorite::class, 'favoritable');
    }
    public function averageRating()
    {
        return $this->reviews()
            ->avg('overall_rating') ?? 0;
    }
}
