<?php

namespace App\Models\Organization;

use App\Models\Location\City;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrganizationUserCity extends Model
{
    protected $table = 'organization_user_cities';

    protected $fillable = [
        'organization_user_id',
        'city_id',
    ];

    public function organizationUser(): BelongsTo
    {
        return $this->belongsTo(OrganizationUser::class);
    }

    public function city(): BelongsTo
    {
        return $this->belongsTo(City::class);
    }
}
