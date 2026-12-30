<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AnnouncementSetting extends Model
{
    protected $fillable = [
        'auto_accommodation_enabled',
        'auto_tour_enabled',
        'accommodation_batch_size',
    ];

    protected function casts(): array
    {
        return [
            'auto_accommodation_enabled' => 'boolean',
            'auto_tour_enabled' => 'boolean',
            'accommodation_batch_size' => 'integer',
        ];
    }

    public static function current(): self
    {
        return static::query()->firstOrCreate([], [
            'auto_accommodation_enabled' => true,
            'auto_tour_enabled' => true,
            'accommodation_batch_size' => 5,
        ]);
    }
}
