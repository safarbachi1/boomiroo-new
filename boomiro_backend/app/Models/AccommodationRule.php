<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AccommodationRule extends Model
{
    protected $fillable = ['accommodation_id', 'rule_key', 'value'];

    public function accommodation()
    {
        return $this->belongsTo(Accommodation::class);
    }
}
