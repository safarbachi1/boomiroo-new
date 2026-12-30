<?php

namespace App\Http\Services\Filament;

use App\Models\Organization\OrganizationalStructure;
use Filament\Facades\Filament;

class ResourceService
{
    public static function getOrganizationFormSelect()
    {
        return \Filament\Forms\Components\Select::make('organization_structure_id')->label(__("Organization"))
            ->required()
            ->default(auth()->user()->organizationalInformation?->structure_id)
            ->options(auth()->user()->getCurrentUserOrganizationalStructure())
            ->searchable()
            ->placeholder('-- سازمان را انتخاب کنید --')->prefixIcon('heroicon-o-building-office')->prefixIconColor('primary');
    }
    public static function getOrganizationFormSelectFilter()
    {
        return \Filament\Forms\Components\Select::make('organization_structure_id')->label(__("Organization"))
            ->required()
            ->options(
                ['' => 'همه'] + auth()->user()->getCurrentUserOrganizationalStructure()
            )
            ->searchable()
            ->placeholder('-- سازمان را انتخاب کنید --')->prefixIcon('heroicon-o-building-office')->prefixIconColor('');
    }
    

}
