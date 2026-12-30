<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Favorite extends Model
{
    protected $fillable = ['passenger_id', 'favoritable_type', 'favoritable_id'];

    public function favoritable()
    {
        return $this->morphTo();
    }


    public function passenger()
    {
        return $this->belongsTo(Passenger::class);
    }
}
