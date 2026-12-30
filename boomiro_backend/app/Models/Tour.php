<?php

namespace App\Models;

use App\Models\Location\City;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Models\Accommodation;


class Tour extends \App\Models\BaseModel
{
    use HasFactory;


    const TripTypes = [
        'domestic' => 'داخلی',
        'international' => 'خارجی',
    ];
    protected $fillable = [
        'title',
        'description',
        'tour_class_id',
        'status',
        'is_featured',
        'base_price',
        'departure_at',
        'return_at',
        'duration_days',
        'transport_type',
        'transport_detail',
        'accommodation_type',
        'nights',
        'capacity',
        'is_group_allowed',
        'min_age',
        'max_age',
        'adults_only',
        'included_services',
        'excluded_services',
        'required_documents',
        'rules',
        'main_images',
        'cancellation_policy',
        'origin_city_id',
        'destination_city_id',
        'tour_leader_id',
        'trip_type',
        'difficulty_level',
        'adult_price',
        'child_price',
        'accommodation_id'

    ];

    protected $casts = [
        'departure_at'           => 'datetime',
        'return_at'              => 'datetime',
        'included_services'      => 'array',
        'excluded_services'      => 'array',
        'required_documents' => 'array',
        'is_group_allowed'       => 'boolean',
        'adults_only'            => 'boolean',
        'is_featured'            => 'boolean',
        'destination_city_id' => 'array',
        'accommodation_id' => 'array',

    ];
    public function images(): HasMany
    {
        return $this->hasMany(TourImage::class);
    }
    public function class()
    {
        return $this->belongsTo(TourClass::class, 'tour_class_id');
    }
    public function accommodation()
    {
        return $this->belongsTo(Accommodation::class);
    }
    public function itineraries()
    {
        return $this->hasMany(TourItinerary::class);
    }

    public function locations()
    {
        return $this->hasMany(TourLocation::class);
    }

    public function categories()
    {
        return $this->belongsToMany(TourCategory::class, 'tour_category_tour');
    }


    public function map()
    {
        return $this->hasOne(TourMap::class);
    }
    public function reviews()
    {
        return $this->morphMany(Review::class, 'reviewable');
    }


   public function averageRating()
    {
        return $this->reviews()
            ->avg('overall_rating') ?? 0;
    }
    public function origin_city()
    {
        return $this->belongsTo(City::class);
    }
    public function destination_city()
    {
        return $this->hasMany(City::class, 'id');
    }
    public function tourLeader()
    {
        return $this->belongsTo(Passenger::class, 'tour_leader_id');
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
    public function reservations()
    {
        return $this->hasMany(TourReservation::class, 'tour_id');
    }
    public function accommodations()
{
    $ids = $this->accommodation_id;

    // اگر خالی بود
    if (empty($ids)) {
        return collect();
    }

    // اگر string بود (دیتای قدیمی)
    if (is_string($ids)) {
        // اگر JSON بود
        $decoded = json_decode($ids, true);
        if (json_last_error() === JSON_ERROR_NONE) {
            $ids = $decoded;
        } else {
            // اگر مثل "1,2,3" بود
            $ids = array_filter(explode(',', $ids));
        }
    }

    // اگر عدد تکی بود
    if (is_numeric($ids)) {
        $ids = [(int) $ids];
    }

    // اگر هنوز آرایه نیست
    if (!is_array($ids)) {
        return collect();
    }

    return Accommodation::with([
            'images',
            'rooms.pricingCalendars',
            'pricingCalendars',
            'city'
        ])
        ->whereIn('id', $ids)
        ->get();
}

}
