<?php

namespace App\Enums;

enum SpaceType: string
{
    case ENTIRE_PLACE = 'entire_place';
    case PRIVATE_ROOM = 'private_room';
    case SHARED_ROOM = 'shared_room';

    public function label(): string
    {
        return match($this) {
            self::ENTIRE_PLACE => 'کل اقامتگاه',
            self::PRIVATE_ROOM => 'اتاق خصوصی',
            self::SHARED_ROOM => 'اتاق اشتراکی',
        };
    }
} 