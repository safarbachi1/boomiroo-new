<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TourCategory extends Model
{
    protected $fillable = ['name'];

    public function tours()
    {
        return $this->belongsToMany(Tour::class, 'tour_category_tour');
    }
}
