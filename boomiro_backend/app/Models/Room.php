<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Room extends Model
{
    protected $fillable = [
        'accommodation_id',
        'name',
        'min_capacity',
        'max_capacity',
        'count',
        'description',
        'extra_person_price',
    ];
    public function facilities()
    {
        return $this->belongsToMany(Facility::class, 'accommodation_facility');
    }
    public function accommodation(): BelongsTo
    {
        return $this->belongsTo(Accommodation::class);
    }

    public function images(): HasMany
    {
        return $this->hasMany(RoomImage::class);
    }


    public function pricingCalendars(): HasMany
    {
        return $this->hasMany(PricingCalendar::class);
    }
}
