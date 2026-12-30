<?php

namespace App\Enums;

enum PermitType: string
{
    case OFFICIAL = 'official';
    case TEMPORARY = 'temporary';
    case PENDING = 'pending';

    public function label(): string
    {
        return match($this) {
            self::OFFICIAL => 'رسمی',
            self::TEMPORARY => 'موقت',
            self::PENDING => 'در حال بررسی',
        };
    }
}