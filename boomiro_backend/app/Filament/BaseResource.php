<?php

namespace App\Filament;

use App\Traits\HasOrganizationalField;
use Filament\Forms\Components\TextInput;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Hash;
use Filament\Facades\Filament;
use Filament\Resources\Resource;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Schema;
use App\Traits\HasRecordLevelAccess;

class BaseResource extends Resource
{
    use HasRecordLevelAccess, HasOrganizationalField;

    /**
     * نام ستون استان در جدول مدل؛ در Resourceهای خاص قابل بازنویسی است.
     */
    protected static ?string $accessControlProvinceColumn = 'province_id';

    /**
     * نام ستون شهر در جدول مدل؛ در Resourceهای خاص قابل بازنویسی است.
     */
    protected static ?string $accessControlCityColumn = 'city_id';

    public static function getEloquentQuery(): Builder
    {
        $query = parent::getEloquentQuery();
        $user = Auth::user();

        if (! $user) {
            return self::applyRecordLevelAccessFilter($query);
        }

        if ($user->hasRole('super_admin')) {
            return self::applyRecordLevelAccessFilter($query);
        }

        $modelInstance = static::getModel()::make();
        $table = $modelInstance->getTable();
        $connectionName = $modelInstance->getConnectionName() ?? config('database.default');

        $provinceIds = method_exists($user, 'getAccessibleProvinceIds') ? $user->getAccessibleProvinceIds() : [];
        $cityIds = method_exists($user, 'getAccessibleCityIds') ? $user->getAccessibleCityIds() : [];

        $provinceColumn = static::$accessControlProvinceColumn ?? 'province_id';
        $cityColumn = static::$accessControlCityColumn ?? 'city_id';

        $applied = false;

        if (
            ! $applied
            && ! empty($provinceIds)
            && Schema::connection($connectionName)->hasColumn($table, $provinceColumn)
        ) {
            $query->where(function ($q) use ($table, $provinceIds, $provinceColumn) {
                $q->whereIn("{$table}.{$provinceColumn}", $provinceIds)
                    ->orWhereNull("{$table}.{$provinceColumn}");
            });
            $applied = true;
        }

        if (
            ! $applied
            && ! empty($cityIds)
            && Schema::connection($connectionName)->hasColumn($table, $cityColumn)
        ) {
            $query->where(function ($q) use ($table, $cityIds, $cityColumn) {
                $q->whereIn("{$table}.{$cityColumn}", $cityIds)
                    ->orWhereNull("{$table}.{$cityColumn}");
            });
        }

        return $query;
    }

    // Centralized permissions without policies, honoring Head role
    public static function canViewAny(): bool
    {
        /** @var \App\Models\User|null $user */
        $user = Auth::user();
        return $user?->hasRole('super_admin')
            || $user?->hasRole('head')
            || $user?->hasRole('user')
            || Gate::allows('view_any_' . static::getModelPermissionPrefix());
    }

    public static function canView($record): bool
    {
        /** @var \App\Models\User|null $user */
        $user = Auth::user();
        return $user?->hasRole('super_admin')
            || $user?->hasRole('head')
            || $user?->hasRole('user')
            || Gate::allows('view_' . static::getModelPermissionPrefix());
    }

    public static function canCreate(): bool
    {
        /** @var \App\Models\User|null $user */
        $user = Auth::user();
        return $user?->hasRole('super_admin')
            || $user?->hasRole('head')
            || $user?->hasRole('user')
            || Gate::allows('create_' . static::getModelPermissionPrefix());
    }

    public static function canEdit($record): bool
    {
        /** @var \App\Models\User|null $user */
        $user = Auth::user();
        return $user?->hasRole('super_admin')
            || $user?->hasRole('head')
            || $user?->hasRole('user')
            || Gate::allows('update_' . static::getModelPermissionPrefix());
    }

    public static function canDelete($record): bool
    {
        /** @var \App\Models\User|null $user */
        $user = Auth::user();
        return $user?->hasRole('super_admin')
            || $user?->hasRole('head')
            || $user?->hasRole('user')
            || Gate::allows('delete_' . static::getModelPermissionPrefix());
    }

    public static function canDeleteAny(): bool
    {
        /** @var \App\Models\User|null $user */
        $user = Auth::user();
        return $user?->hasRole('super_admin')
            || $user?->hasRole('head')
            || $user?->hasRole('user')
            || Gate::allows('delete_any_' . static::getModelPermissionPrefix());
    }

    protected static function makePasswordField(
        string $field = 'password',
        ?string $label = null
    ): TextInput {
        return TextInput::make($field)
            ->label($label ?? 'رمز عبور')
            ->password()
            ->revealable()
            ->maxLength(255)
            ->required(fn(string $operation): bool => $operation === 'create' && static::canResetPasswords())
            ->dehydrateStateUsing(fn(?string $state): ?string => filled($state) ? Hash::make($state) : null)
            ->dehydrated(fn(?string $state): bool => filled($state))
            ->helperText('در صورت خالی بودن این فیلد، رمز عبور فعلی تغییر نخواهد کرد.')
            ->visible(fn(): bool => static::canResetPasswords())
            ->columnSpanFull();
    }

    protected static function canResetPasswords(): bool
    {
        return auth()->user()?->canResetUsersPassword() ?? false;
    }
}
