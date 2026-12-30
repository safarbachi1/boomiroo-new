<?php

namespace App\Enums;

enum OwnershipType: string
{
    case PERSONAL = 'personal';
    case RENTAL = 'rental';
    case MANAGEMENT = 'management';

    public function label(): string
    {
        return match($this) {
            self::PERSONAL => 'شخصی',
            self::RENTAL => 'اجاره‌ای',
            self::MANAGEMENT => 'مدیریتی',
        };
    }
} 