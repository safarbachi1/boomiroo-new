<?php

namespace App\Models\Organization;

use App\Enums\OrganizationLevel;
use App\Models\Location\Province;
use App\Models\User;
use App\Observers\OrganizationObserver;
use Illuminate\Database\Eloquent\Attributes\ObservedBy;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

#[ObservedBy(OrganizationObserver::class)]
class Organization extends Model
{
    use SoftDeletes;

    protected $table = 'organizations';

    protected $fillable = [
        'name',
        'slug',
        'logo',
        'icon',
        'tel',
        'fax',
        'industry',
        'personnel_count',
        'address',
        'national_id',
        'economy_code',
        'level',
        'parent_id',
        'code',
        'order',
        'is_active',
        'province_id',
    ];

    protected function casts(): array
    {
        return [
            'level' => OrganizationLevel::class,
            'is_active' => 'boolean',
        ];
    }

    public function structures(): HasMany
    {
        return $this->hasMany(Structure::class);
    }

    public function parent(): BelongsTo
    {
        return $this->belongsTo(Organization::class, 'parent_id');
    }

    public function children(): HasMany
    {
        return $this->hasMany(Organization::class, 'parent_id')->orderBy('order');
    }

    public function province(): BelongsTo
    {
        return $this->belongsTo(Province::class, 'province_id');
    }

    public function scopeLevel(Builder $query, OrganizationLevel|string $level): Builder
    {
        return $query->where('level', $level instanceof OrganizationLevel ? $level->value : $level);
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    public function scopeRoot(Builder $query): Builder
    {
        return $query->whereNull('parent_id');
    }

    public function hasParent(): bool
    {
        return $this->parent_id !== null;
    }

    public function hasChildren(): bool
    {
        return $this->children()->exists();
    }
}
