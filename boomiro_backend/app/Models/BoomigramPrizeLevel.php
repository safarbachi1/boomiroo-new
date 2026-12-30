<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BoomigramPrizeLevel extends Model
{
    protected $fillable = [
        'view_type',
        'level_key',
        'level_label',
        'prize_amount',
    ];
}
