<?php

namespace App\Enums;

enum AnnouncementSource: string
{
    case Manual = 'manual';
    case Accommodation = 'accommodation';
    case Tour = 'tour';
}
