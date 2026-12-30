<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AccommodationFacility extends Model
{
    use HasFactory;
    protected $fillable = ["Accommodation_id",'facility_id'];

    protected $table = 'accommodation_facility';
    public $timestamps = false;
}
