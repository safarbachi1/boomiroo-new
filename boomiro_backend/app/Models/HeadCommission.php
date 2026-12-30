<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class HeadCommission extends Model
{
    protected $fillable = [
        'head_id',
        'reservation_type',
        'reservation_id',
        'province_id',
        'base_amount',
        'commission_percent',
        'commission_amount',
        'status',
        'paid_at',
        'note',
    ];

    protected $casts = [
        'base_amount' => 'integer',
        'commission_percent' => 'float',
        'commission_amount' => 'integer',
        'paid_at' => 'datetime',
    ];

    public function head(): BelongsTo
    {
        return $this->belongsTo(User::class, 'head_id');
    }

    public function province(): BelongsTo
    {
        return $this->belongsTo(\App\Models\Location\Province::class, 'province_id');
    }
}
