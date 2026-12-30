<?php

namespace App\Facades;

use Illuminate\Support\Facades\Facade;

/**
 * @method static int incrementByKey(string $key, ?int $ttlSeconds = null, ?string $topZsetKey = null, ?string $topMember = null, int $incrementBy = 1)
 * @method static int getByKey(string $key)
 * @method static array getTop(string $zsetKey, int $limit = 10)
 * @method static int incrementGenericPage(string $slug, ?int $ttlSeconds = null)
 * @method static int incrementLandingTour(int|string $id)
 * @method static int incrementLandingStay(int|string $id)
 * @method static int incrementSearchStay(?int $ttlSeconds = null)
 * @method static int incrementSearchTour(?int $ttlSeconds = null)
 * @method static int incrementBlog(string $slug, ?int $ttlSeconds = null)
 * @method static int incrementBoomigram(string $slug, ?int $ttlSeconds = null)
 * @method static array getTopStays(int $limit = 10)
 * @method static array getTopTours(int $limit = 10)
 * @method static string keyForPage(string $slug)
 * @method static string keyForLandingTour(int|string $id)
 * @method static string keyForLandingStay(int|string $id)
 * @method static string keyForSearchStay()
 * @method static string keyForSearchTour()
 * @method static string keyForBlog(string $slug)
 * @method static string keyForBoomigram(string $slug)
 * @method static string keyForTopStays()
 * @method static string keyForTopTours()
 *
 * @see \App\Services\RedisPageViewService
 */
class PageViews extends Facade
{
	protected static function getFacadeAccessor(): string
	{
		return \App\Services\RedisPageViewService::class;
	}
}




