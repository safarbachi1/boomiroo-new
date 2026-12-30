<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FacilityGroup extends Model
{
    use HasFactory;
    protected $fillable = ['name','description'];

    protected $table = 'facility_groups';
    
    /* protected static function newFactory()
    {
        return \Modules\Residences\Database\factories\FacilityGroupFactory::new();
    } */

    public function facilities(){
        return $this->hasMany(Facility::class,'group_id');
    }
    
}
