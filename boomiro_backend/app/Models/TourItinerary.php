<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TourItinerary extends Model
{
    protected $fillable = [
        'tour_id', 'day', 'time', 'title', 'description','breakfast','lunch','dinner','snack',
    ];

    protected $casts = [
        'time' => 'datetime:H:i',
    ];

    public function tour()
    {
        return $this->belongsTo(Tour::class);
    }
}
