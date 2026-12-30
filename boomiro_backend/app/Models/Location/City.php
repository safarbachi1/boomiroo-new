<?php

namespace App\Models\Location;

use App\Enums\Status;
use App\Models\Accommodation;
use App\Models\Tour;
use App\Traits\HasBanners;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class City extends Model
{
    use SoftDeletes,HasBanners;

    protected $table    = 'ar_cities';
    protected $fillable = ['province_id', 'name', 'latitude', 'longitude', 'status'];
    protected $casts    = ['status' => Status::class];

    public function province(): BelongsTo
    {
        return $this->belongsTo(Province::class);
    }
    public function accommodations()
    {
        return $this->hasMany(Accommodation::class);
    }
    public function tours()
    {
        return $this->hasMany(Tour::class, 'destination_city_id');
    }
}
