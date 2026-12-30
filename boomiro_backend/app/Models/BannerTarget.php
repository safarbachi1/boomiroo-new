<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BannerTarget extends Model
{
    protected $fillable = ['banner_id', 'targetable_id', 'targetable_type'];

    public function targetable()
    {
        return $this->morphTo();
    }
}

