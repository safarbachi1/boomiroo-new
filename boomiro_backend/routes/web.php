<?php

use Filament\Pages\Dashboard;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\AuthController;
use App\Models\Discount;
use Ariaieboy\Jalali\Jalali;
use Dedoc\Scramble\Scramble;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Illuminate\Support\Facades\Cache;



Route::get('/', fn() => redirect()->intended(Dashboard::getUrl()));

Route::get('/login', fn() => redirect()->intended(filament()->getLoginUrl()))->name('login');

if (App::environment('local')) {
    $shamsiDate = Jalali::forge(now())->format('%Y-%m-%d');
    $cacheKey = 'scramble_route_cache_' . $shamsiDate;

    // if (!Cache::has($cacheKey)) {
    //     Artisan::call('route:clear');

    //     $ttl = now()->endOfDay()->diffInSeconds(now());
    //     Cache::put($cacheKey, true, $ttl);
    // }

    $path = $shamsiDate . '-docs-api';
    Scramble::registerUiRoute($path);
    Scramble::registerJsonSpecificationRoute($path . '.json');
}








