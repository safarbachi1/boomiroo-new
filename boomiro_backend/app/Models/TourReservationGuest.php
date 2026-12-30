<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TourReservationGuest extends Model
{
    protected $fillable = [
        'tour_reservation_id',
        'full_name',
        'national_code',
        'gender',
        'birth_date',
    ];

    public function reservation()
    {
        return $this->belongsTo(TourReservation::class, 'tour_reservation_id');
    }
}
