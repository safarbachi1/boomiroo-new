<?php

namespace App\Models\Organization;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class OrganizationUser extends Model
{
    use SoftDeletes;

    protected $table = 'organization_user';

    protected $fillable = ['organization_id', 'user_id'];

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function provinces(): HasMany
    {
        return $this->hasMany(OrganizationUserProvince::class);
    }

    public function cities(): HasMany
    {
        return $this->hasMany(OrganizationUserCity::class);
    }
}
