<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BoomigramVideo extends Model
{

    protected $fillable = [
        'is_active',
        'is_winner',
        'cover_image',
        'video_file',
        'description',
        'title',
        'view_type',
        'views',
    ];

    public function getPrizeAmountAttribute(): ?int
    {
        $views = $this->views;
        $viewType = $this->view_type;
        $levelKey = null;

        switch (true) {
            case $views < 50000:
                $levelKey = 'under_50k';
                break;
            case $views >= 50000 && $views < 100000:
                $levelKey = '50k_100k';
                break;
            case $views >= 100000 && $views < 200000:
                $levelKey = '100k_200k';
                break;
            case $views >= 200000 && $views < 500000:
                $levelKey = '200k_500k';
                break;
            case $views >= 500000 && $views < 1000000:
                $levelKey = '500k_1m';
                break;
            case $views >= 1000000:
                $levelKey = 'above_1m';
                break;
        }

        if (!$levelKey) {
            return null;
        }

        return \App\Models\BoomigramPrizeLevel::query()
            ->where('view_type', $viewType)
            ->where('level_key', $levelKey)
            ->value('prize_amount');
    }
    public function getFormattedViewsAttribute(): string
    {
        $views = $this->views;

        if ($views >= 1000000) {
            $million = $views / 1000000;
            return rtrim(rtrim(number_format($million, 1), '0'), '.') . ' میلیون';
        }

        if ($views >= 1000) {
            $thousand = $views / 1000;
            return rtrim(rtrim(number_format($thousand, 1), '0'), '.') . ' هزار';
        }

        return (string) $views;
    }
}
