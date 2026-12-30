<?php

namespace App\Enums;

enum SleepingSpaceType: string
{
    case SINGLE_BED = 'single_bed';
    case DOUBLE_BED = 'double_bed';
    case SOFA_BED = 'sofa_bed';
    case BUNK_BED = 'bunk_bed';

    public function label(): string
    {
        return match($this) {
            self::SINGLE_BED => 'تخت یک نفره',
            self::DOUBLE_BED => 'تخت دو نفره',
            self::SOFA_BED => 'مبل تختخواب‌شو',
            self::BUNK_BED => 'تخت دو طبقه',
        };
    }
} 