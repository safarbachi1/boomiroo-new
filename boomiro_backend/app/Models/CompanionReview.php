<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CompanionReview extends BaseModel
{
    protected $fillable = [
        'name',
        'avatar',
        'rating',
        'comment',
        'is_active'
    ];

    protected $casts = [
        'rating' => 'integer',
        'is_active' => 'boolean',
    ];

    /**
     * دریافت نظرات فعال
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * دریافت نظرات بر اساس امتیاز
     */
    public function scopeByRating($query, $rating)
    {
        return $query->where('rating', $rating);
    }
}