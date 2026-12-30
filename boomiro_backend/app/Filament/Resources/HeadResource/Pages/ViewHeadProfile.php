<?php

namespace App\Filament\Resources\HeadResource\Pages;

use App\Filament\Resources\AccommodationResource;
use App\Filament\Resources\HeadResource;
use App\Models\User;
use App\Models\Location\Province;
use App\Models\Organization\OrganizationalStructure;
use Ariaieboy\Jalali\Jalali;
use Carbon\Carbon;
use Filament\Resources\Pages\ViewRecord;
use Filament\Actions;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Schema;

class ViewHeadProfile extends ViewRecord
{
    protected static string $resource = HeadResource::class;
    protected static string $view = 'filament.resources.users.profile';

    public function mount(int | string $record): void
    {
        parent::mount($record);
        
        // بررسی دسترسی - فقط خود کاربر یا super admin می‌تواند پروفایل را ببیند
        if (!$this->canViewProfile()) {
            abort(403, 'شما اجازه مشاهده این پروفایل را ندارید.');
        }
    }

    protected function canViewProfile(): bool
    {
        $currentUser = Auth::user();
        
        // خود کاربر می‌تواند پروفایل خود را ببیند
        if ($currentUser->id === $this->record->id) {
            return true;
        }
        
        // super admin می‌تواند همه پروفایل‌ها را ببیند
        if ($currentUser->hasRole('super_admin')) {
            return true;
        }
        
        // اگر کاربر فعلی head است، بررسی کند که آیا سرشاخه مورد نظر در زیرمجموعه‌اش هست یا نه
        if ($currentUser->hasRole('head')) {
            return $this->isUnderCurrentHeadStructure($currentUser, $this->record);
        }
        
        return false;
    }

    protected function isUnderCurrentHeadStructure(User $currentHead, User $targetHead): bool
    {
        if (!method_exists($currentHead, 'getCurrentUserOrganizationalStructure')) {
            return false;
        }

        $currentStructureMap = collect($currentHead->getCurrentUserOrganizationalStructure());
        $targetStructureMap = collect($targetHead->getCurrentUserOrganizationalStructure());

        // بررسی تداخل در ساختار سازمانی
        $commonStructures = $currentStructureMap->keys()->intersect($targetStructureMap->keys());
        
        return $commonStructures->isNotEmpty();
    }

    protected function getHeaderActions(): array
    {
        return [
            Actions\Action::make('edit_profile')
                ->label('ویرایش پروفایل')
                ->icon('heroicon-s-pencil-square')
                ->url(static::getResource()::getUrl('edit', ['record' => $this->record]))
                ->color('primary')
                ->visible(fn () => $this->canEditProfile()),

            Actions\Action::make('back')
                ->label('بازگشت')
                ->icon('heroicon-s-arrow-right')
                ->url(static::getResource()::getUrl('index'))
                ->color('gray'),
        ];
    }

    protected function canEditProfile(): bool
    {
        $currentUser = Auth::user();
        
        // خود کاربر یا super admin می‌تواند ویرایش کند
        if ($currentUser->id === $this->record->id || $currentUser->hasRole('super_admin')) {
            return true;
        }

        // سرشاخه بالاتر می‌تواند سرشاخه‌های زیرمجموعه را ویرایش کند
        if ($currentUser->hasRole('head')) {
            return $this->isUnderCurrentHeadStructure($currentUser, $this->record);
        }

        return false;
    }

    protected function viewOrganizationStructure(): void
    {
        // نمایش ساختار سازمانی در modal یا redirect
        $this->dispatch('show-organization-modal');
    }

    protected function viewGeographicalCoverage(): void
    {
        // نمایش پوشش جغرافیایی
        $this->dispatch('show-coverage-modal');
    }

    public function getTitle(): string
    {
        return "پروفایل سرشاخه {$this->record->name}";
    }

    /**
     * تمام داده‌ها (اقامتگاه، تور، چت، آمار، ساختار، پوشش) بر اساس صاحب پروفایل (کاربری که پروفایلش را می‌بینیم)
     * است، نه کاربر لاگین‌شده. مثلاً وقتی سوپرادمین پروفایل سرشاخه اصفهان را می‌بیند،
     * اقامتگاه‌ها و تورهای همان سرشاخه اصفهان نمایش داده می‌شود.
     */
    protected function getViewData(): array
    {
        $user = $this->record; // صاحب پروفایل (همان کاربری که پروفایلش را می‌بینیم)

        // دریافت ساختار سازمانی صاحب پروفایل
        $organizationStructure = $this->getOrganizationStructure($user);

        // دریافت پوشش جغرافیایی
        $geographicalCoverage = $this->getGeographicalCoverage($user);

        // دریافت اقامتگاه‌های تحت پوشش (فقط استان‌های قابل دسترسی این سرشاخه)
        $accommodations = $this->getAccessibleAccommodations($user);
        $accommodationsTotal = $accommodations->total();

        // دریافت تورهای تحت پوشش (فقط استان‌های قابل دسترسی این سرشاخه)
        $tours = $this->getAccessibleTours($user);

        // دریافت چت‌های کاربر
        $chats = $this->getUserChats($user);
        $role = $user->roles()->pluck('name')->first();

        // آمار فعالیت‌ها
        $stats = [
            'total_logins' => $this->getTotalLogins($user),
            'last_login' => $user->last_login,
            'created_chats' => $chats->filter(fn ($chat) => $chat->sender_id === $user->id && $chat->sender_type === $role)->count(),
            'total_accommodations' => $accommodationsTotal,
            'total_tours' => $tours->count(),
            'account_age' => $user->created_at ? round($user->created_at->diffInHours(now()) / 24, 2) : 0,
            'organizational_structures' => count($organizationStructure['structures'] ?? []),
            'covered_provinces' => count($geographicalCoverage['provinces'] ?? []),
            'covered_cities' => count($geographicalCoverage['cities'] ?? []),
        ];

        // نقش‌ها و مجوزها
        $roles = $user->roles()->with('permissions')->get();
        $permissions = $user->getAllPermissions();

        return [
            'record' => $user,
            'accommodations' => $accommodations,
            'accommodationsTotal' => $accommodationsTotal,
            'accommodationIndexUrl' => $this->buildAccommodationIndexUrl($user),
            'tours' => $tours,
            'chats' => $chats,
            'stats' => $stats,
            'roles' => $roles,
            'permissions' => $permissions,
            'canEdit' => $this->canEditProfile(),
            'organizationStructure' => $organizationStructure,
            'geographicalCoverage' => $geographicalCoverage,
            'formatShamsi' => function ($date): string {
                if (! $date) {
                    return '';
                }
                return Jalali::forge($date)->format('%Y/%m/%d %H:%M');
            },
            'formatShamsiDate' => function ($date): string {
                if (! $date) {
                    return '';
                }
                return Jalali::forge($date)->format('%Y/%m/%d');
            },
        ];
    }

    protected function getOrganizationStructure(User $user): array
    {
        if (!method_exists($user, 'getCurrentUserOrganizationalStructure')) {
            return ['structures' => [], 'details' => []];
        }

        $structureMap = collect($user->getCurrentUserOrganizationalStructure());
        $structures = [];
        $details = [];

        foreach ($structureMap as $id => $name) {
            $structures[] = [
                'id' => $id,
                'name' => $name,
            ];

            // اگر مدل OrganizationalStructure وجود دارد، جزئیات بیشتری دریافت کنید
            if (class_exists(OrganizationalStructure::class)) {
                $structure = OrganizationalStructure::find($id);
                if ($structure) {
                    $details[] = [
                        'id' => $id,
                        'name' => $name,
                        'type' => $structure->type ?? 'نامشخص',
                        'parent' => $structure->parent_name ?? null,
                        'level' => $structure->level ?? 0,
                    ];
                }
            }
        }

        return [
            'structures' => $structures,
            'details' => $details,
        ];
    }

    protected function getGeographicalCoverage(User $user): array
    {
        if (!method_exists($user, 'getCurrentUserOrganizationalStructure')) {
            return ['provinces' => [], 'cities' => []];
        }

        $structureMap = collect($user->getCurrentUserOrganizationalStructure());
        $structureNames = $structureMap->values()->all();

        $provinces = [];
        $cities = [];

        if (!empty($structureNames)) {
            // دریافت استان‌های تحت پوشش
            $coveredProvinces = Province::whereIn('name', $structureNames)->get();
            $provinces = $coveredProvinces->map(function ($province) {
                return [
                    'id' => $province->id,
                    'name' => $province->name,
                    'cities_count' => $province->cities ? $province->cities->count() : 0,
                ];
            })->toArray();

            // دریافت شهرهای تحت پوشش
            if (class_exists(\App\Models\Location\City::class)) {
                foreach ($coveredProvinces as $province) {
                    if ($province->cities) {
                        foreach ($province->cities as $city) {
                            $cities[] = [
                                'id' => $city->id,
                                'name' => $city->name,
                                'province_name' => $province->name,
                            ];
                        }
                    }
                }
            }
        }

        return [
            'provinces' => $provinces,
            'cities' => $cities,
        ];
    }

    /**
     * اقامتگاه‌هایی که در استان‌های قابل دسترسی این سرشاخه هستند (ساختار سازمانی + province_id).
     */
    /**
     * استان‌های قابل دسترسی صاحب پروفایل (همان منطق داشبورد و BaseResource).
     * سوپرادمین: null یعنی بدون فیلتر. سرشاخه/سایر: از getAccessibleProvinceIds().
     *
     * @return int[]|null
     */
    protected function getProvinceIdsForProfileOwner(User $user): ?array
    {
        if (method_exists($user, 'hasRole') && $user->hasRole('super_admin')) {
            return null;
        }

        $ids = method_exists($user, 'getAccessibleProvinceIds') ? $user->getAccessibleProvinceIds() : [];

        return $ids;
    }

    /**
     * اقامتگاه‌های تحت پوشش صاحب پروفایل؛ همان فیلتر داشبورد و BaseResource (getAccessibleProvinceIds).
     */
    protected function getAccessibleAccommodations(User $user): \Illuminate\Contracts\Pagination\LengthAwarePaginator
    {
        if (! class_exists(\App\Models\Accommodation::class)) {
            return new \Illuminate\Pagination\LengthAwarePaginator([], 0, 12);
        }

        $provinceIds = $this->getProvinceIdsForProfileOwner($user);

        $query = \App\Models\Accommodation::query()
            ->withoutGlobalScope('approved_published')
            ->with(['province:id,name', 'city:id,name,province_id']);

        if ($provinceIds !== null && $provinceIds !== []) {
            $query->whereIn('province_id', $provinceIds);
        } elseif ($provinceIds !== null && $provinceIds === []) {
            $query->whereRaw('0=1');
        }

        return $query->latest()->paginate(12, ['*'], 'accommodations_page');
    }

    protected function buildAccommodationIndexUrl(User $user): string
    {
        $url = AccommodationResource::getUrl('index');
        $provinceIds = $this->getProvinceIdsForProfileOwner($user);
        $query = [];

        if (is_array($provinceIds) && count($provinceIds) === 1) {
            $query['tableFilters']['province_id']['value'] = $provinceIds[0];
        } elseif (is_array($provinceIds) && count($provinceIds) > 1) {
            $query['tableFilters']['province_id']['values'] = array_values($provinceIds);
        }

        $linkedBoombaanId = \App\Models\Accommodation::query()
            ->when(is_array($provinceIds) && $provinceIds !== [], fn ($q) => $q->whereIn('province_id', $provinceIds))
            ->whereNotNull('boombaan_id')
            ->value('boombaan_id');

        if ($linkedBoombaanId) {
            $query['tableFilters']['boombaan_id']['value'] = $linkedBoombaanId;
        }

        if ($query === []) {
            return $url;
        }

        return $url.'?'.http_build_query($query);
    }

    /**
     * تورهای تحت پوشش صاحب پروفایل؛ همان فیلتر داشبورد (مبدا در استان‌های getAccessibleProvinceIds).
     */
    protected function getAccessibleTours(User $user): \Illuminate\Support\Collection
    {
        if (! class_exists(\App\Models\Tour::class)) {
            return collect([]);
        }

        $provinceIds = $this->getProvinceIdsForProfileOwner($user);

        $query = \App\Models\Tour::query()->with(['origin_city:id,name,province_id']);

        if ($provinceIds !== null && $provinceIds !== []) {
            $query->whereHas('origin_city', fn ($c) => $c->whereIn('province_id', $provinceIds));
        } elseif ($provinceIds !== null && $provinceIds === []) {
            $query->whereRaw('0=1');
        }

        return $query->latest()->get();
    }
    protected function getUserChats(User $user): \Illuminate\Support\Collection
    {
        if (!class_exists(\App\Models\Chat::class)) {
            return collect([]);
        }
        $role = $user->roles()->pluck('name')->first();
    
        $query = \App\Models\Chat::where(function ($query) use ($user) {
            $query->where(function ($q) use ($user) {
                $q->where('sender_id', $user->id)
                ->where('sender_type', $user->roles()->pluck('name')->first());
            })
            ->orWhere(function ($q) use ($user) {
                $q->where('receiver_id', $user->id)
                ->where('receiver_type', $user->roles()->pluck('name')->first());
            });
        })->latest()->limit(10);
    
        // دیباگ
        // dd($query->toSql(), $query->getBindings());
    
        return $query->get();
    }

    


    protected function getTotalLogins(User $user): int
    {
        // در صورت وجود جدول activity log می‌توانید تعداد login ها را بشمارید
        // فعلاً یک عدد فرضی برمی‌گردانیم
        return rand(10, 100);
    }

    /**
     * متد برای نمایش اطلاعات امنیتی
     */
    public function getSecurityInfo(): array
    {
        return [
            'two_factor_enabled' => $this->record->two_factor_secret ? true : false,
            'last_password_change' => $this->record->password_changed_at ?? $this->record->created_at,
            'failed_login_attempts' => 0, // در صورت وجود جدول مربوطه
            'active_sessions' => 1, // در صورت وجود سیستم session tracking
        ];
    }

    /**
     * متد برای دریافت آخرین فعالیت‌ها
     */
    public function getRecentActivities(): array
    {
        // در صورت وجود سیستم activity log
        return [
            [
                'action' => 'ورود به سیستم',
                'date' => now()->subHours(2),
                'ip' => '192.168.1.1',
            ],
            [
                'action' => 'ویرایش پروفایل',
                'date' => now()->subDays(1),
                'ip' => '192.168.1.1',
            ],
        ];
    }

    /**
     * دریافت زیرمجموعه‌های سازمانی
     */
    public function getSubordinateHeads(): \Illuminate\Support\Collection
    {
        if (!$this->record->hasRole('head')) {
            return collect([]);
        }

        $currentStructureMap = collect($this->record->getCurrentUserOrganizationalStructure());
        $currentStructureIds = $currentStructureMap->keys()->all();

        return User::role('head')
            ->where('id', '!=', $this->record->id)
            ->whereHas('organizationalStructures', function ($query) use ($currentStructureIds) {
                $query->whereIn('organizational_structure_id', $currentStructureIds);
            })
            ->get();
    }
}