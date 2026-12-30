<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AccommodationReservationGuest extends Model
{
    protected $fillable = [
        'reservation_id',
        'full_name',
        'national_code',
        'gender',
        'birth_date'
    ];

    protected $casts = [
        'birth_date' => 'date',
    ];

    public function reservation(): BelongsTo
    {
        return $this->belongsTo(AccommodationReservation::class);
    }
}
