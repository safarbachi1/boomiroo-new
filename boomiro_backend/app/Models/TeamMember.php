<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TeamMember extends BaseModel
{
    protected $fillable = [
        'first_name',
        'last_name',
        'image',
        'position',
        'order',
        'is_active',
    ];

    protected $casts = [
        'order' => 'integer',
        'is_active' => 'boolean',
    ];

    /**
     * دریافت نام کامل
     */
    public function getFullNameAttribute(): string
    {
        return trim($this->first_name . ' ' . $this->last_name);
    }

    // رابطه با ساختار سازمانی در صورت نیاز می‌تواند اضافه شود

    /**
     * دریافت اعضای فعال تیم
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * مرتب‌سازی بر اساس order
     */
    public function scopeOrdered($query)
    {
        return $query->orderBy('order', 'asc');
    }
}
