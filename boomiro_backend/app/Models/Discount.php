<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class Discount extends Model
{
    protected $fillable = [
        'type', // code, last_minute, percent, amount
        'code', // nullable
        'amount', // nullable
        'percent', // nullable
        'max_discount_amount', // nullable - حداکثر مبلغ تخفیف برای کدهای تخفیف
        'start_at',
        'end_at',
        'applies_to', // all_accommodations, all_tours, accommodation, tour
        'accommodation_id', // nullable
        'tour_id', // nullable
        'user_id', // nullable
        'for_all_users', // boolean
        'plan_type', // accommodation, tour
    ];

    protected $casts = [
        'start_at' => 'datetime',
        'end_at' => 'datetime',
        'for_all_users' => 'boolean',
        'max_discount_amount' => 'decimal:2',
    ];

    public function accommodation(): BelongsTo
    {
        return $this->belongsTo(Accommodation::class);
    }

    public function tour(): BelongsTo
    {
        return $this->belongsTo(Tour::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
} 