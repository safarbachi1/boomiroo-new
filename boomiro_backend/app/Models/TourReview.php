<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TourReview extends Model
{
    protected $fillable = ['tour_id', 'passenger_id', 'rating', 'comment'];

    public function tour()
    {
        return $this->belongsTo(Tour::class);
    }

    public function passenger()
    {
        return $this->belongsTo(Passenger::class);
    }
}
