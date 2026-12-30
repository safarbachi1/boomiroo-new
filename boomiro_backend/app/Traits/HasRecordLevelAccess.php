<?php

namespace App\Traits;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Schema;

trait HasRecordLevelAccess
{
    protected static function getModelPermissionPrefix(): string
    {
        $modelClass = static::$model ?? static::getModel();

        $className = class_basename($modelClass);

        $formattedName = '';

        for ($i = 0; $i < strlen($className); $i++) {
            $char = $className[$i];

            if (ctype_upper($char) && $i > 0) {
                $formattedName .= '::' . strtolower($char);
            } else {
                $formattedName .= strtolower($char);
            }
        }

        return $formattedName; // مثلا accommodation یا user::profile
    }

    public static function applyRecordLevelAccessFilter(Builder $query): Builder
    {
        /** @var \App\Models\User|null $user */
        $user = Auth::user();

        if ($user && method_exists($user, 'hasRole') && $user->hasRole('super_admin')) {
            return $query;
        }
        
        // اگر head باشه
        if ($user && method_exists($user, 'hasRole') && $user->hasRole('head')) {
            $structureMap = collect($user->getCurrentUserOrganizationalStructure());

            $structureIds   = $structureMap->keys()->all();    // [2, 5, 7]
            $structureNames = $structureMap->values()->all();  // ["اصفهان", "بخش مرکزی اصفهان", "شیراز"]

            $coveredProvinceIds = [];
            if (!empty($structureNames)) {
                $coveredProvinceIds = \App\Models\Location\Province::whereIn('name', $structureNames)->pluck('id')->all();
            }

            return $query->where(function ($q) use ($structureIds, $coveredProvinceIds) {
                $q->whereIn('organization_structure_id', $structureIds);

                if (!empty($coveredProvinceIds) && Schema::hasColumn($q->getModel()->getTable(), 'province_id')) {
                    $q->orWhereIn('province_id', $coveredProvinceIds);
                }
            });
        }

        $resource = static::getModelPermissionPrefix();
        $prefix   = fn($key) => "{$key}_{$resource}";
            

        // دسترسی کامل
        if ($user && method_exists($user, 'can') && $user->can($prefix('all_entities_access'))) {
            return $query;
        }

        // دسترسی به واحد سازمانی + زیرمجموعه‌ها
        if ($user && method_exists($user, 'can') && $user->can($prefix('self_organizational_unit_and_subcategories_records_access'))) {
            $structureMap = method_exists($user, 'getCurrentUserOrganizationalStructure')
                ? collect($user->getCurrentUserOrganizationalStructure())
                : collect();

            $structureIds   = $structureMap->keys()->all();
            $structureNames = $structureMap->values()->filter()->all();

            $coveredProvinceIds = [];
            if (!empty($structureNames)) {
                $coveredProvinceIds = \App\Models\Location\Province::whereIn('name', $structureNames)->pluck('id')->all();
            }

            return $query->where(function ($q) use ($structureIds, $coveredProvinceIds) {
                $q->whereIn('organization_structure_id', $structureIds);

                if (!empty($coveredProvinceIds) && Schema::hasColumn($q->getModel()->getTable(), 'province_id')) {
                    $q->orWhereIn('province_id', $coveredProvinceIds);
                }
            });
        }

        // دسترسی فقط به واحد سازمانی خودش
        if ($user && method_exists($user, 'can') && $user->can($prefix('self_organizational_unit_records_access'))) {
            $id = $user->organizationalInformation?->structure_id;
            return $query->where('organization_structure_id', $id);
        }

        // دسترسی فقط به رکوردهای خودش
        if ($user && method_exists($user, 'can') && $user->can($prefix('self_records_access'))) {
            return $query->where('created_by', $user->id);
        }


        // هیچ دسترسی
        return $query->whereRaw('0=1');
    }

    public static function canExportToExcel(): bool
    {
        /** @var \App\Models\User|null $user */
        $user = Auth::user();

        if ($user && method_exists($user, 'hasRole') && ($user->hasRole('super_admin') || $user->hasRole('head'))) {
            return true;
        }

        $resource     = static::getModelPermissionPrefix();
        $permissionKey = "export_to_excel_{$resource}";

        return $user && method_exists($user, 'can') && $user->can($permissionKey);
    }
}
