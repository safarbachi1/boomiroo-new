<?php

namespace App\Traits;

use BezhanSalleh\FilamentShield\Traits\HasPageShield as BaseHasPageShield;
use Filament\Facades\Filament;

trait HasPageShield
{
    use BaseHasPageShield {
        BaseHasPageShield::canAccess as baseCanAccess;
    }

    public static function canAccess(array $parameters = []): bool
    {
        $permission = static::getPagePermission();
        $user = Filament::auth()?->user();

        if ($permission && $user) {
            return $user->can($permission);
        }

        $parentClass = get_parent_class(static::class);

        if ($parentClass && method_exists($parentClass, 'canAccess')) {
            return $parentClass::canAccess($parameters);
        }

        return true;
    }

    public static function shouldRegisterNavigation(array $parameters = []): bool
    {
        if (! static::canAccess($parameters)) {
            return false;
        }

        $parentClass = get_parent_class(static::class);

        if ($parentClass && method_exists($parentClass, 'shouldRegisterNavigation')) {
            return $parentClass::shouldRegisterNavigation($parameters);
        }

        return true;
    }
}
