<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class InstallmentVerification extends Model
{
    protected $fillable = [
        'passenger_id',
        'national_code',
        'is_verified',
    ];

    public function passenger()
    {
        return $this->belongsTo(Passenger::class);
    }
}
