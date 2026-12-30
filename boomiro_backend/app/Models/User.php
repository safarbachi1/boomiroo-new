<?php

namespace App\Models;

use App\Enums\RoleEnum;
use App\Enums\Status;
use App\Enums\UserRole;
use App\Models\Organization\Organization;
use App\Models\Organization\OrganizationUser;
use App\Models\Organization\OrganizationalStructure;
use App\Models\Question\ServiceRequest;
use App\Models\User\Profile;
use App\Models\User\UserOrganizationalInformation;
use App\Observers\UserObserver;
use App\Traits\Trait\HasRoles;
use BezhanSalleh\FilamentShield\Traits\HasPanelShield;
use Filament\Models\Contracts\FilamentUser;
use Filament\Models\Contracts\HasAvatar;
use Filament\Panel;
use Illuminate\Database\Eloquent\Attributes\ObservedBy;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\Storage;

#[ObservedBy(UserObserver::class)]
class User extends Authenticatable implements FilamentUser, HasAvatar
{
    use HasFactory, Notifiable, HasRoles, HasPanelShield;

    protected $fillable = [
        'name',
        'email',
        'password',
        'mobile',
        'commission_percent',
        'mobile_verified_at',
        'avatar_url',
        'role',
        'ip',
        'agent',
        'last_login',
        'banned_until',
        'must_password_reset',
        'can_password_reset',
        'password_never_expires',
        'status',
        'sso_id',
        'sso_data',
        'sso_synced_at',
    ];

    protected $hidden = [
        'password',
        'remember_token'
    ];
    
    protected function casts(): array
    {
        return [
            'email_verified_at'  => 'datetime',
            'mobile_verified_at' => 'datetime',
            'banned_until'       => 'datetime',
            'password'           => 'hashed',
            'role'               => UserRole::class,
            'status'             => Status::class,
            'sso_synced_at'      => 'datetime',
            'sso_data'           => 'array',
        ];
    }

    public function isActive(): bool
    {
        if ($this->status == Status::INACTIVE) {
            return false;
        }

        if (is_null($this->mobile_verified_at) && is_null($this->sso_synced_at)) {
            return false;
        }

        if (filled($this->banned_until)) {
            return false;
        }

        return true;
    }


    // can access panel if is either `admin` or `active`
    public function canAccessPanel(Panel $panel): bool
    {
        return
            $this->role == UserRole::ADMIN || $this->isActive();
    }

    public function canResetUsersPassword(): bool
    {
        return $this->isSuperAdmin();
    }

    public function getFilamentAvatarUrl(): ?string
    {
        return $this->avatar_url ? Storage::url($this->avatar_url) : null;
    }

    // Relationships

    public function profile(): HasOne
    {
        return $this->hasOne(Profile::class);
    }

    public function organizationalInformation(): HasOne
    {
        return $this->hasOne(UserOrganizationalInformation::class);
    }

    public function organizations(): BelongsToMany
    {
        return $this->belongsToMany(Organization::class, table: 'organization_user');
    }
    
    public function organizationUsers(): HasMany
    {
        return $this->hasMany(OrganizationUser::class);
    }

    /**
     * استان‌های قابل دسترسی کاربر بر اساس سازمان‌های اختصاص‌یافته (با محدودیت استان/شهر).
     * سوپرادمین محدودیت ندارد؛ برای بقیه از رکوردهای organization_user_provinces جمع‌آوری می‌شود.
     *
     * @return int[]
     */
    public function getAccessibleProvinceIds(): array
    {
        if (method_exists($this, 'hasRole') && $this->hasRole('super_admin')) {
            return [];
        }

        return $this->organizationUsers()
            ->with('provinces')
            ->get()
            ->pluck('provinces')
            ->flatten()
            ->pluck('province_id')
            ->unique()
            ->values()
            ->all();
    }

    /**
     * شهرهای قابل دسترسی کاربر بر اساس سازمان‌های اختصاص‌یافته (با محدودیت شهر).
     * سوپرادمین محدودیت ندارد؛ برای بقیه از رکوردهای organization_user_cities جمع‌آوری می‌شود.
     *
     * @return int[]
     */
    public function getAccessibleCityIds(): array
    {
        if (method_exists($this, 'hasRole') && $this->hasRole('super_admin')) {
            return [];
        }

        return $this->organizationUsers()
            ->with('cities')
            ->get()
            ->pluck('cities')
            ->flatten()
            ->pluck('city_id')
            ->unique()
            ->values()
            ->all();
    }

    public function otps(): HasMany
    {
        return $this->hasMany(Otp::class);
    }
    public function canComment(): bool
    {
        return true;
    }
     public function getCurrentUserOrganizationalStructure()
    {
        $structureId = $this->organizationalInformation?->structure_id;
        if (!$structureId) {
            return [];
        }

        $structure = OrganizationalStructure::find($structureId);
        if (!$structure) {
            return [];
        }

        $result = [$structure->id => $structure->title];

        $queue = [$structure->id];

        while ($queue) {
            $parentId = array_shift($queue);
            $children = OrganizationalStructure::where('parent_id', $parentId)->get();
            foreach ($children as $child) {
                $result[$child->id] = $child->title;
                $queue[] = $child->id;
            }
        }

        return $result;
    }


}
