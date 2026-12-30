<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PricingCalendar extends Model
{
    protected $fillable = [
        'accommodation_id',
        'room_id',
        'pricing_type',
        'season_name',
        'is_unavailable',
        'weekday_price',
        'weekend_price',
        'peak_price',
        'extra_person_price',
        'specific_date_price'
    ];

    public function accommodation()
    {
        return $this->belongsTo(Accommodation::class);
    }

    public function room()
    {
        return $this->belongsTo(Room::class);
    }
}
