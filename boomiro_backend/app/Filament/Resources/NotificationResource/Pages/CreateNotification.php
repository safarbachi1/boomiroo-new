<?php

namespace App\Filament\Resources\NotificationResource\Pages;

use App\Enums\AnnouncementSource;
use App\Filament\Resources\NotificationResource;
use Filament\Resources\Pages\CreateRecord;

class CreateNotification extends CreateRecord
{
    protected static string $resource = NotificationResource::class;

    protected function mutateFormDataBeforeCreate(array $data): array
    {
        $data['source'] = AnnouncementSource::Manual->value;

        return $data;
    }
}
