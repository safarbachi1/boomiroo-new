<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Facility extends Model
{
    use HasFactory;
    protected $fillable = ['group_id','name','description'];

    protected $table = 'facilities';
    public function Accommodations()
    {
        return $this->belongsToMany(Accommodation::class, 'accommodation_facility');
    }
    public function facilityGroups()
    {
        return $this->belongsToMany(FacilityGroup::class, 'facility_group_facility');
    }
}
