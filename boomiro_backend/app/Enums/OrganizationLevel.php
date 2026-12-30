<?php

namespace App\Enums;

use Filament\Support\Contracts\HasColor;
use Filament\Support\Contracts\HasDescription;
use Filament\Support\Contracts\HasIcon;
use Filament\Support\Contracts\HasLabel;

/**
 * سطوح سازمانی
 *
 * Headquarters: سطح ستادی
 * Provincial: سطح استانی
 * County: سطح شهرستانی
 */
enum OrganizationLevel: string implements HasColor, HasDescription, HasIcon, HasLabel
{
    case HEADQUARTERS = 'headquarters';
    case PROVINCIAL = 'provincial';
    case COUNTY = 'county';

    public function getLabel(): string
    {
        return match ($this) {
            self::HEADQUARTERS => 'ستادی',
            self::PROVINCIAL => 'استانی',
            self::COUNTY => 'شهرستانی',
        };
    }

    public function getColor(): string
    {
        return match ($this) {
            self::HEADQUARTERS => 'indigo',
            self::PROVINCIAL => 'green',
            self::COUNTY => 'orange',
        };
    }

    public function getIcon(): string
    {
        return match ($this) {
            self::HEADQUARTERS => 'heroicon-o-building-office',
            self::PROVINCIAL => 'heroicon-o-building-office',
            self::COUNTY => 'heroicon-o-building-office',
        };
    }

    public function getDescription(): string
    {
        return match ($this) {
            self::HEADQUARTERS => 'سطح ستادی',
            self::PROVINCIAL => 'سطح استانی',
            self::COUNTY => 'سطح شهرستانی',
        };
    }
}
