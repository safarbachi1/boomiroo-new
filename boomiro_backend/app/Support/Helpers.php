<?php

namespace App\Support;

use App\Models\Setting;
use CodeWithDennis\SimpleAlert\Components\Forms\SimpleAlert;
use Filament\Notifications\Notification;
use Filament\Forms;
use Illuminate\Support\Facades\Blade;
use Illuminate\Support\Facades\Schema;

if (! function_exists('App\Support\translate')) {
    function translate($key): string
    {
        // Normalize enums and labelable values to string before transforming
        if ($key instanceof \Filament\Support\Contracts\HasLabel) {
            $key = $key->getLabel();
        } elseif ($key instanceof \BackedEnum) {
            $key = $key->value;
        } elseif ($key instanceof \UnitEnum) {
            $key = $key->name;
        }

        return __(
            str((string) $key)
                ->headline()
                ->lower()
                ->ucfirst()
                ->before('.')
                ->before('id')
                ->squish()
                ->value()
        );
    }
}

if (! function_exists('error')) {
    function error(string $title = null, string $message = null): void
    {
        Notification::make()
            ->danger()
            ->title($title ?? __('Error'))
            ->body($message)
            ->send();
    }
}

if (! function_exists('saved')) {
    function saved(string $message = null): void
    {
        Notification::make()
            ->success()
            ->title($message ?? __('Saved Successfully'))
            ->send();
    }
}


if (! function_exists('formComponentsConfiguration')) {
    function formComponentsConfiguration(): void
    {
        Forms\Components\Field::configureUsing(function ($component) {
            $component->inlineLabel();
        });

        Forms\Components\Checkbox::configureUsing(fn($component) => $component->inlineLabel(false));
        Forms\Components\Radio::configureUsing(fn($component) => $component->inline()->options([0 => __('No'), 1 => __('Yes')]));
        SimpleAlert::configureUsing(fn($component) => $component->inlineLabel(false));
    }
}

if (! function_exists('loading')) {
    function loading($target): false|string
    {
        return Blade::render('<x-filament::loading-indicator wire:loading wire:target="' . $target . '" class="h-5 w-5"/>');
    }
}
if (! function_exists('setting')) {
    function setting($column)
    {
        if (! Schema::hasTable('settings')) {
            return null;
        }

        $setting = Setting::query()
            ->select($column)
            ->first();

        return $setting?->$column;
    }
}
if (! function_exists('page_view_increment_key')) {
    function page_view_increment_key(string $key, ?int $ttlSeconds = null): int
    {
        /** @var \App\Services\RedisPageViewService $svc */
        $svc = app(\App\Services\RedisPageViewService::class);
        return $svc->incrementByKey($key, $ttlSeconds);
    }
}
if (! function_exists('page_view_get_key')) {
    function page_view_get_key(string $key): int
    {
        /** @var \App\Services\RedisPageViewService $svc */
        $svc = app(\App\Services\RedisPageViewService::class);
        return $svc->getByKey($key);
    }
}
if (! function_exists('page_view_top_stays')) {
    function page_view_top_stays(int $limit = 10): array
    {
        /** @var \App\Services\RedisPageViewService $svc */
        $svc = app(\App\Services\RedisPageViewService::class);
        return $svc->getTopStays($limit);
    }
}
if (! function_exists('page_view_top_tours')) {
    function page_view_top_tours(int $limit = 10): array
    {
        /** @var \App\Services\RedisPageViewService $svc */
        $svc = app(\App\Services\RedisPageViewService::class);
        return $svc->getTopTours($limit);
    }
}
function convertToPersianNumber($input)
{
    $english = ['0','1','2','3','4','5','6','7','8','9'];
    $persian = ['۰','۱','۲','۳','۴','۵','۶','۷','۸','۹'];
    return str_replace($english, $persian, $input);
}
function getUsersList()
{
    $users = \App\Models\User::all();
    $users_array = [];
    $users->map(function ($item) use (&$users_array) {
        $users_array[$item->id] = $item->name . ' ' . $item->family . ' ' . $item->username;
    });
    return $users_array;
}


