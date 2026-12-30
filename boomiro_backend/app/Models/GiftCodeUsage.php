<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class GiftCodeUsage extends Model
{
    protected $fillable = [
        'gift_code_id',
        'passenger_id',
        'amount',
        'used_at',
        'description'
    ];

    protected $casts = [
        'used_at' => 'datetime',
        'amount' => 'integer',
    ];

    /**
     * رابطه با کد هدیه
     */
    public function giftCode(): BelongsTo
    {
        return $this->belongsTo(GiftCode::class);
    }

    /**
     * رابطه با کاربر
     */
    public function passenger(): BelongsTo
    {
        return $this->belongsTo(Passenger::class);
    }
}
