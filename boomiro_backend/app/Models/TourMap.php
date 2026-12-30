<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TourMap extends Model
{
    protected $fillable = ['tour_id', 'route_data', 'points_of_interest'];

    protected $casts = [
        'route_data' => 'array',
        'points_of_interest' => 'array',
    ];

    public function tour()
    {
        return $this->belongsTo(Tour::class);
    }
}
