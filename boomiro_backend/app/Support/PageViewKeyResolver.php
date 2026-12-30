<?php

namespace App\Support;

use App\Services\RedisPageViewService;
use Illuminate\Http\Request;

class PageViewKeyResolver
{
	public function __construct(public RedisPageViewService $service)
	{
	}

	/**
	 * Resolve Redis key and TTL for the current request based on route config.
	 *
	 * @return array{key:string, ttl:?int, type:string}|null
	 */
	public function resolve(Request $request): ?array
	{
		$route = $request->route();
		if ($route === null) {
			return null;
		}

		$name = $route->getName();
		$config = config('pageviews.routes', []);
		$apiConfig = config('pageviews.api_routes', []);
		$ttlMap = config('pageviews.ttl', []);

		// API routes: check if request is from API group
		if ($request->is('api/*')) {
			$apiPath = trim(preg_replace('#^api/#', '', $request->path()), '/');

			// 1. لندینگ اقامتگاه: api/accommodations/{id}
			if (preg_match('#^accommodations/(\d+)$#', $apiPath, $m)) {
				return ['key' => $this->service->keyForLandingStay($m[1]), 'ttl' => null, 'type' => 'landing_stay'];
			}
			// 2. لندینگ تور: api/tours/{id}
			if (preg_match('#^tours/(\d+)$#', $apiPath, $m)) {
				return ['key' => $this->service->keyForLandingTour($m[1]), 'ttl' => null, 'type' => 'landing_tour'];
			}
			// 3. سرچ/لیست اقامتگاه
			if (preg_match('#^accommodations(/search|/filter)?$#', $apiPath)) {
				return ['key' => $this->service->keyForSearchStay(), 'ttl' => $ttlMap['search_stay'] ?? config('pageviews.default_ttl'), 'type' => 'search_stay'];
			}
			// 4. سرچ/لیست تور
			if (preg_match('#^tours(/search|/filter|/by-category/.*)?$#', $apiPath)) {
				return ['key' => $this->service->keyForSearchTour(), 'ttl' => $ttlMap['search_tour'] ?? config('pageviews.default_ttl'), 'type' => 'search_tour'];
			}
			// 5. صفحه اصلی
			if (in_array($apiPath, ['home', 'homepage', 'tours/featured', 'banners'], true)) {
				return ['key' => $this->service->keyForPage('home'), 'ttl' => $ttlMap['home'] ?? config('pageviews.default_ttl'), 'type' => 'home'];
			}

			// API named route explicit mapping
			if (is_string($name) && isset($apiConfig[$name])) {
				$entry = $apiConfig[$name];
				$type = $entry['type'] ?? 'api_generic';
				$ttl = $ttlMap[$type] ?? config('pageviews.default_ttl');
				return [
					'key' => $this->service->keyForApi($name),
					'ttl' => $ttl,
					'type' => $type,
				];
			}

			// Fallback: if API route has a name, use it; otherwise use path
			if (is_string($name) && $name !== '') {
				$type = 'api_generic';
				$ttl = $ttlMap[$type] ?? config('pageviews.default_ttl');
				return [
					'key' => $this->service->keyForApi($name),
					'ttl' => $ttl,
					'type' => $type,
				];
			}

			// Last resort: use path for API routes without names
			$path = trim(str_replace('api/', '', $request->path()), '/');
			$slug = $path !== '' ? str($path)->replace('/', ':')->toString() : 'api:index';
			$type = 'api_generic';
			$ttl = $ttlMap[$type] ?? config('pageviews.default_ttl');
			return [
				'key' => $this->service->keyForApi($slug),
				'ttl' => $ttl,
				'type' => $type,
			];
		}

		// WEB named route mapping
		if (is_string($name) && isset($config[$name])) {
			$entry = $config[$name];
			$type = $entry['type'] ?? 'generic_page';

			return $this->buildForType($type, $entry, $route->parameters(), $ttlMap);
		}

		// Fallback: generate from path as generic page slug
		$path = trim($request->path(), '/');
		if ($path === '') {
			$type = 'home';
			$ttl = $ttlMap[$type] ?? config('pageviews.default_ttl');
			return [
				'key' => $this->service->keyForPage('home'),
				'ttl' => $ttl,
				'type' => $type,
			];
		}

		$slug = str($path)->replace('/', ':')->toString();
		$ttl = $ttlMap['generic_page'] ?? config('pageviews.default_ttl');
		return [
			'key' => $this->service->keyForPage($slug),
			'ttl' => $ttl,
			'type' => 'generic_page',
		];
	}

	/**
	 * @param array<string,mixed> $entry
	 * @param array<string,mixed> $params
	 * @param array<string,int|null> $ttlMap
	 * @return array{key:string, ttl:?int, type:string}|null
	 */
	protected function buildForType(string $type, array $entry, array $params, array $ttlMap): ?array
	{
		$ttl = $ttlMap[$type] ?? config('pageviews.default_ttl');

		switch ($type) {
			case 'landing_tour':
				$idParam = $entry['param'] ?? 'tour';
				$id = (string) ($params[$idParam] ?? '');
				if ($id === '') {
					return null;
				}
				return ['key' => $this->service->keyForLandingTour($id), 'ttl' => null, 'type' => $type];

			case 'landing_stay':
				$idParam = $entry['param'] ?? 'stay';
				$id = (string) ($params[$idParam] ?? '');
				if ($id === '') {
					return null;
				}
				return ['key' => $this->service->keyForLandingStay($id), 'ttl' => null, 'type' => $type];

			case 'home':
				return ['key' => $this->service->keyForPage('home'), 'ttl' => $ttl, 'type' => $type];

			case 'search_stay':
				return ['key' => $this->service->keyForSearchStay(), 'ttl' => $ttl, 'type' => $type];

			case 'search_tour':
				return ['key' => $this->service->keyForSearchTour(), 'ttl' => $ttl, 'type' => $type];

			case 'blog':
				$slugParam = $entry['param'] ?? 'slug';
				$slug = (string) ($params[$slugParam] ?? '');
				if ($slug === '') {
					return null;
				}
				return ['key' => $this->service->keyForBlog($slug), 'ttl' => $ttl, 'type' => $type];

			case 'boomigram':
				$slugParam = $entry['param'] ?? 'slug';
				$slug = (string) ($params[$slugParam] ?? '');
				if ($slug === '') {
					return null;
				}
				return ['key' => $this->service->keyForBoomigram($slug), 'ttl' => $ttl, 'type' => $type];

			case 'generic_page':
			default:
				$slug = (string) ($entry['slug'] ?? 'page');
				return ['key' => $this->service->keyForPage($slug), 'ttl' => $ttl, 'type' => 'generic_page'];
		}
	}
}


