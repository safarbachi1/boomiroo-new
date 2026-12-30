<?php

namespace App\Models;

use App\Models\Location\City;
use Illuminate\Database\Eloquent\Model;

class PopularAccommodation extends Model
{
    protected $fillable = ['city_id', 'image'];

    public function city()
    {
        return $this->belongsTo(City::class);
    }

}
