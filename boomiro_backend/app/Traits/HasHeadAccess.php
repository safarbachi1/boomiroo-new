<?php
namespace App\Traits;

use Illuminate\Support\Facades\Schema;

trait HasHeadAccess
{
    public function scopeAccessibleByHead($query, $user)
    {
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

        return $query;
    }
}
