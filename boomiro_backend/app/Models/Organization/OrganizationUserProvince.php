<?php

namespace App\Models\Organization;

use App\Models\Location\Province;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrganizationUserProvince extends Model
{
    protected $table = 'organization_user_provinces';

    protected $fillable = [
        'organization_user_id',
        'province_id',
    ];

    public function organizationUser(): BelongsTo
    {
        return $this->belongsTo(OrganizationUser::class);
    }

    public function province(): BelongsTo
    {
        return $this->belongsTo(Province::class);
    }
}
