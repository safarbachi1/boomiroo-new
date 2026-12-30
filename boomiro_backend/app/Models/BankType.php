<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BankType extends Model
{
    protected $fillable = ['name', 'active'];

    protected $casts = [
        'active' => 'boolean',
    ];

    /**
     * Scope: فقط بانک‌های فعال
     */
    public function scopeActive($query)
    {
        return $query->where('active', true);
    }
}
