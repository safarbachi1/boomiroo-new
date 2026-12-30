<?php

namespace App\Models\Location;

use App\Enums\Status;
use App\Models\Accommodation;
use App\Traits\HasBanners;
use Firefly\FilamentBlog\Models\Post;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;


class Province extends Model
{
    use SoftDeletes ,HasBanners;


    protected $table    = 'ar_provinces';
    protected $fillable = ['name', 'name_en', 'latitude', 'longitude', 'status'];
    protected $casts    = ['status' => Status::class];

    public function cities(): HasMany
    {
        return $this->hasMany(City::class);
    }
    public function accommodations()
    {
        return $this->hasMany(Accommodation::class);
    }
     public function posts()
    {
        return $this->hasMany(Post::class);
    }
}
