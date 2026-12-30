<?php
namespace App\Traits;

use App\Models\Banner;
use Illuminate\Database\Eloquent\Relations\MorphToMany;

trait HasBanners
{
    public function banners(): MorphToMany
    {
    return $this->morphToMany(Banner::class, 'targetable', 'banner_targets');
    }
}