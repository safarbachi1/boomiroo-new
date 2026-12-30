<?php

namespace App\Http\Middleware;

use App\Support\PageViewKeyResolver;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use App\Services\RedisPageViewService;

class PageViewTrackingMiddleware
{
	public function __construct(
		public PageViewKeyResolver $resolver,
		public RedisPageViewService $service,
	) {
	}

	public function handle(Request $request, Closure $next): Response
	{
		$response = $next($request);

		try {
			$resolved = $this->resolver->resolve($request);
			if ($resolved !== null) {
				$key = $resolved['key'];
				$ttl = $resolved['ttl'];
				$type = $resolved['type'] ?? 'generic_page';

                                // 1. حذف ربات‌های خزنده از آمار
                                $ua = strtolower((string) $request->userAgent());
                                if ($ua !== '' && preg_match('/googlebot|bingbot|yandex|baiduspider|ahrefsbot|semrushbot|mj12bot|dotbot|petalbot|facebookexternalhit|twitterbot|telegrambot/i', $ua)) {
                                        return $response;
                                }

                                // 2. تشخیص آی‌پی واقعی کاربر
                                $ip = $request->header('CF-Connecting-IP')
                                        ?? $request->header('X-Real-IP')
                                        ?? ($request->header('X-Forwarded-For') ? trim(explode(',', $request->header('X-Forwarded-For'))[0]) : null)
                                        ?? $request->ip()
                                        ?? 'unknown';

                                // 3. جلوگیری از شمارش تکراری هر آی‌پی برای هر صفحه به مدت 30 دقیقه (1800 ثانیه)
                                $dedupKey = 'views:dedup:' . md5($ip . '|' . $key);
                                if (!\Illuminate\Support\Facades\Redis::setnx($dedupKey, 1)) {
                                        return $response;
                                }
                                \Illuminate\Support\Facades\Redis::expire($dedupKey, 1800);

				// For landing pages, increment top sets as well when resolvable.
				if (str_starts_with($key, 'landing:stay:')) {
					$id = (string) str($key)->after('landing:stay:')->before(':views');
					$this->service->incrementByKey($key, null, $this->service->keyForTopStays(), $id);
				} elseif (str_starts_with($key, 'landing:tour:')) {
					$id = (string) str($key)->after('landing:tour:')->before(':views');
					$this->service->incrementByKey($key, null, $this->service->keyForTopTours(), $id);
				} else {
					$this->service->incrementByKey($key, $ttl);
				}

				// Global totals & daily aggregations
				$today = now()->format('Ymd');
				$this->service->incrementByKey('views:total');
				$this->service->incrementByKey("views:daily:total:{$today}", 60 * 60 * 24 * 62);

				$category = match ($type) {
					'landing_stay' => 'landing:stay',
					'landing_tour' => 'landing:tour',
					'search_stay' => 'search:stay',
					'search_tour' => 'search:tour',
					'blog' => 'blog',
					'boomigram' => 'boomigram',
					'home' => 'page:home',
					default => 'page:generic',
				};
				$this->service->incrementByKey("views:daily:category:{$category}:{$today}", 60 * 60 * 24 * 62);
			}
		} catch (\Throwable $e) {
			// Never block the response if Redis is unavailable.
			report($e);
		}

		return $response;
	}
}


