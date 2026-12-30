<?php

namespace App\Traits;

use Filament\Forms\Components\Hidden;

trait HasOrganizationalField
{
    public static function organizationalStructureField(): Hidden
    {
        return Hidden::make('organization_structure_id')
            ->default(fn() => auth()->user()?->organizationalInformation?->structure_id);
    }
}
