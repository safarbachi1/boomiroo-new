<?php

namespace App\Models;

use App\Models\Location\City;
use Illuminate\Database\Eloquent\Model;

class PopularTour extends Model
{
    protected $fillable = ['city_id', 'image'];

    public function city()
    {
        return $this->belongsTo(City::class);
    }

    // public function minTourPrice()
    // {
    //     return $this->city->tours()->min('base_price');
    // }
    public function minTourPrice()
    {
        return \App\Models\Tour::whereJsonContains('destination_city_id', (string) $this->city_id)
            ->min('base_price') ?? 0;
    }
    
}
