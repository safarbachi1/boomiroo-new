<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TourLocation extends Model
{
    protected $fillable = [
        'tour_id', 'type', 'location_name', 'approx_arrival',
    ];

    public function tour()
    {
        return $this->belongsTo(Tour::class);
    }
}
