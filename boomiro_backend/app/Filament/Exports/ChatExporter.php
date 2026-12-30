<?php

namespace App\Filament\Exports;

use App\Models\Chat;

class ChatExporter extends ModelExporter
{
    protected static ?string $model = Chat::class;
}


