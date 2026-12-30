<?php

namespace App\Services;

use Illuminate\Support\Facades\Redis;

class RedisPageViewService
{
	/**
	 * Increment a key and optionally its related "top" zset.
	 */
	public function incrementByKey(string $key, ?int $ttlSeconds = null, ?string $topZsetKey = null, ?string $topMember = null, int $incrementBy = 1): int
	{
		$newValue = (int) Redis::incrby($key, $incrementBy);

		if ($ttlSeconds !== null && $ttlSeconds > 0) {
			// Only set expire if it was not previously set or remains persistent.
			$ttl = (int) Redis::ttl($key);
			if ($ttl === -1) {
				Redis::expire($key, $ttlSeconds);
			}
		}

		if ($topZsetKey !== null && $topMember !== null) {
			Redis::zincrby($topZsetKey, $incrementBy, $topMember);
		}

		return $newValue;
	}

	/**
	 * Get integer value for a view counter key.
	 */
	public function getByKey(string $key): int
	{
		$value = Redis::get($key);
		return $value !== null ? (int) $value : 0;
	}

	/**
	 * Get top N from a sorted set as [member => score].
	 */
	public function getTop(string $zsetKey, int $limit = 10): array
	{
		if ($limit < 1) {
			$limit = 1;
		}
		$results = Redis::zrevrange($zsetKey, 0, $limit - 1, 'WITHSCORES');
		// Laravel's Redis returns a flat array alternating member/score; normalize:
		$normalized = [];
		if (is_array($results) && !empty($results)) {
			if (array_is_list($results)) {
				for ($i = 0; $i < count($results) - 1; $i += 2) {
					$normalized[(string) $results[$i]] = (int) $results[$i + 1];
				}
			} else {
				foreach ($results as $member => $score) {
					$normalized[(string) $member] = (int) $score;
				}
			}
		}
		return $normalized;
	}

	/**
	 * Sum integer values of keys matching a pattern via SCAN.
	 */
	public function sumByPattern(string $pattern, int $scanCount = 100): int
	{
		$cursor = '0';
		$total = 0;
		do {
			$response = Redis::scan($cursor, 'MATCH', $pattern, 'COUNT', $scanCount);
			$cursor = is_array($response) ? (string) $response[0] : '0';
			$keys = is_array($response) ? (array) $response[1] : [];
			foreach ($keys as $k) {
				$v = Redis::get($k);
				if ($v !== null) {
					$total += (int) $v;
				}
			}
		} while ($cursor !== '0');
		return $total;
	}

	/**
	 * Sum all scores in a zset.
	 */
	public function sumZset(string $zsetKey): int
	{
		$members = Redis::zrevrange($zsetKey, 0, -1, 'WITHSCORES');
		$sum = 0;
		if (is_array($members) && !empty($members)) {
			if (array_is_list($members)) {
				for ($i = 0; $i < count($members) - 1; $i += 2) {
					$sum += (int) $members[$i + 1];
				}
			} else {
				foreach ($members as $score) {
					$sum += (int) $score;
				}
			}
		}
		return $sum;
	}

	/**
	 * Return daily series for last N days from keys with format prefix:{Ymd}.
	 *
	 * @return array<string,int> map of Ymd => value
	 */
	public function getDailySeries(string $prefix, int $days = 30): array
	{
		$result = [];
		for ($i = $days - 1; $i >= 0; $i--) {
			$day = now()->subDays($i)->format('Ymd');
			$key = "{$prefix}:{$day}";
			$result[$day] = $this->getByKey($key);
		}
		return $result;
	}

	// Convenience helpers matching required key schema

	public function incrementGenericPage(string $slug, ?int $ttlSeconds = null): int
	{
		$key = $this->keyForPage($slug);
		return $this->incrementByKey($key, $ttlSeconds);
	}

	public function incrementLandingTour(int|string $id): int
	{
		$key = $this->keyForLandingTour($id);
		// No expiry for landing pages by requirement.
		// Update top set
		return $this->incrementByKey($key, null, $this->keyForTopTours(), (string) $id);
	}

	public function incrementLandingStay(int|string $id): int
	{
		$key = $this->keyForLandingStay($id);
		// No expiry for landing pages by requirement.
		// Update top set
		return $this->incrementByKey($key, null, $this->keyForTopStays(), (string) $id);
	}

	public function incrementSearchStay(?int $ttlSeconds = null): int
	{
		$key = $this->keyForSearchStay();
		return $this->incrementByKey($key, $ttlSeconds);
	}

	public function incrementSearchTour(?int $ttlSeconds = null): int
	{
		$key = $this->keyForSearchTour();
		return $this->incrementByKey($key, $ttlSeconds);
	}

	public function incrementBlog(string $slug, ?int $ttlSeconds = null): int
	{
		$key = $this->keyForBlog($slug);
		return $this->incrementByKey($key, $ttlSeconds);
	}

	public function incrementBoomigram(string $slug, ?int $ttlSeconds = null): int
	{
		$key = $this->keyForBoomigram($slug);
		return $this->incrementByKey($key, $ttlSeconds);
	}

	public function getTopStays(int $limit = 10): array
	{
		return $this->getTop($this->keyForTopStays(), $limit);
	}

	public function getTopTours(int $limit = 10): array
	{
		return $this->getTop($this->keyForTopTours(), $limit);
	}

	// Key builders

	public function keyForPage(string $slug): string
	{
		return "page:{$slug}:views";
	}

	public function keyForLandingTour(int|string $id): string
	{
		return "landing:tour:{$id}:views";
	}

	public function keyForLandingStay(int|string $id): string
	{
		return "landing:stay:{$id}:views";
	}

	public function keyForSearchStay(): string
	{
		return "search:stay:views";
	}

	public function keyForSearchTour(): string
	{
		return "search:tour:views";
	}

	public function keyForBlog(string $slug): string
	{
		return "blog:{$slug}:views";
	}

	public function keyForBoomigram(string $slug): string
	{
		return "boomigram:{$slug}:views";
	}

	public function keyForTopStays(): string
	{
		return "top:stays";
	}

	public function keyForTopTours(): string
	{
		return "top:tours";
	}

	/**
	 * Generic API endpoint counter key: api:{routeName}:views
	 */
	public function keyForApi(string $routeName): string
	{
		// Normalize route name separators for readability if needed
		return "api:{$routeName}:views";
	}
}


