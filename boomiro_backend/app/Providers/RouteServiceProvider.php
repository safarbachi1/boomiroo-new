<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\ServiceProvider;

class RouteServiceProvider extends ServiceProvider
{
    /**
     * Register services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap services.
     */
    public function boot(): void
    {
        $this->configureRateLimiting();
    }

    private function configureRateLimiting(): void
    {
        RateLimiter::for('api-login', function (Request $request) {
            $key = $request->ip() . '|' . ($request->input('mobile') ?? 'guest');

            return Limit::perMinutes(5, 5)
                ->by($key)
                ->response(function () {
                    return response()->json([
                        'message' => 'تعداد تلاش‌های ورود بیش از حد مجاز است. لطفاً ۵ دقیقه دیگر تلاش کنید.',
                    ], 429);
                });
        });
    }
}
