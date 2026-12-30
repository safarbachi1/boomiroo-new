<?php

namespace App\Services\HomePage;

use App\Http\Resources\AccommodationResource;
use App\Http\Resources\BannerResource;
use App\Http\Resources\CompanionReviewResource;
use App\Http\Resources\PostResource;
use App\Http\Resources\TourCardResource;
use App\Models\Accommodation;
use App\Models\AccommodationReservation;
use App\Models\Banner;
use App\Models\CompanionReview;
use App\Models\HomePageSetting;
use App\Models\Location\Province;
use App\Models\Review;
use App\Models\Tour;
use Firefly\FilamentBlog\Models\Post;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

class HomePageDataService
{
    /**
     * @return array<string, mixed>
     */
    public function build(int $limit, ?HomePageSetting $setting = null): array
    {
        $setting ??= HomePageSetting::current();
        $sections = $setting->allSections();

        $effectiveLimit = fn (string $key): int => (int) ($sections[$key]['limit'] ?? $limit);

        $northAccommodations = $this->fetchAccommodations($sections['north_accommodations'], $effectiveLimit('north_accommodations'));
        $southAccommodations = $this->fetchAccommodations($sections['south_accommodations'], $effectiveLimit('south_accommodations'));
        $instantBookings = $this->fetchAccommodations($sections['instant_bookings'], $effectiveLimit('instant_bookings'));
        $amazingDiscounts = $this->fetchAccommodations($sections['amazing_discounts'], $effectiveLimit('amazing_discounts'));
        $latestTours = $this->fetchTours($sections['latest_tours'], $effectiveLimit('latest_tours'));
        $featuredTours = $this->fetchTours($sections['featured_tours'], $effectiveLimit('featured_tours'));
        $latestPosts = $this->fetchPosts($sections['latest_posts'], $effectiveLimit('latest_posts'));

        return [
            'north_accommodations' => AccommodationResource::collection($northAccommodations),
            'south_accommodations' => AccommodationResource::collection($southAccommodations),
            'instant_bookings' => AccommodationResource::collection($instantBookings),
            'latest_posts' => PostResource::collection($latestPosts),
            'latest_tours' => TourCardResource::collection($latestTours),
            'featured_tours' => TourCardResource::collection($featuredTours),
            'popular_provinces' => $this->buildPopularProvinces($sections['popular_provinces']),
            'home_stats' => $this->buildHomeStats($sections['home_stats']),
            'companion_reviews' => $this->formatCompanionReviewsForApi(
                $sections['companion_reviews'],
                $effectiveLimit('companion_reviews'),
            ),
            'amazing_discounts' => AccommodationResource::collection($amazingDiscounts),
            'registration_banner' => $this->buildRegistrationBanner($sections['registration_banner']),
            'advertisements_banner' => $this->buildAdvertisementsBanner($sections['advertisements_banner']),
            'frontend_theme' => \App\Models\Setting::query()->value('frontend_theme') ?: 'classic',
        ];
    }

    public function cacheKey(int $limit): string
    {
        $setting = HomePageSetting::current();
        $sectionsHash = md5(json_encode($setting->sections ?? []));

        return "home_page_data_limit_{$limit}_config_{$sectionsHash}";
    }

    public function cacheDurationHours(?HomePageSetting $setting = null): int
    {
        $setting ??= HomePageSetting::current();

        return max(1, (int) ($setting->cache_duration_hours ?? config('home_page.default_cache_hours', 3)));
    }

    public function forgetCache(int $limit = 6): void
    {
        Cache::forget($this->cacheKey($limit));

        foreach ([6, 8, 10, 12] as $commonLimit) {
            Cache::forget($this->cacheKey($commonLimit));
        }
    }

    public function warmCache(int $limit = 6): array
    {
        $duration = now()->addHours($this->cacheDurationHours());
        $key = $this->cacheKey($limit);

        return Cache::remember($key, $duration, fn (): array => $this->build($limit));
    }

    /**
     * @return array<string, mixed>
     */
    public function buildResolved(int $limit = 6): array
    {
        return $this->resolveResponsePayload($this->build($limit));
    }

    /**
     * @param  array<string, mixed>  $payload
     * @return array<string, mixed>
     */
    public function resolveResponsePayload(array $payload): array
    {
        return collect($payload)->map(function (mixed $value): mixed {
            if ($value instanceof AnonymousResourceCollection || $value instanceof JsonResource) {
                return $value->resolve();
            }

            return $value;
        })->all();
    }

    /**
     * @param  array<string, mixed>  $config
     */
    public function fetchAccommodations(array $config, int $limit): Collection
    {
        if (! ($config['enabled'] ?? true)) {
            return collect();
        }

        $query = $this->publishedAccommodationQuery()->with($this->accommodationRelations($config));
        $this->applyAccommodationFilters($query, $config);

        if (($config['has_discount'] ?? false) === true) {
            $query->whereHas('discountRules', fn (Builder $discountQuery) => $discountQuery->where('discount_percent', '>', 0))
                ->withMax('discountRules as max_discount_percent', 'discount_percent');
        }

        return $this->mergeManualAndAutomatic(
            $query,
            $config['ordered_ids'] ?? [],
            $limit,
            fn (Builder $builder, string $sortBy) => $this->applyAccommodationSort($builder, $sortBy, $config),
            $config['sort_by'] ?? 'created_at',
        );
    }

    /**
     * @param  array<string, mixed>  $config
     */
    public function fetchTours(array $config, int $limit): Collection
    {
        if (! ($config['enabled'] ?? true)) {
            return collect();
        }

        $query = Tour::query()
            ->with(['categories', 'origin_city', 'images'])
            ->where('status', 1);

        if ($config['featured_only'] ?? false) {
            $query->where('is_featured', true);
        }

        if (! empty($config['category_id'])) {
            $query->whereHas('categories', fn (Builder $categoryQuery) => $categoryQuery->where('tour_categories.id', $config['category_id']));
        }

        return $this->mergeManualAndAutomatic(
            $query,
            $config['ordered_ids'] ?? [],
            $limit,
            fn (Builder $builder, string $sortBy) => $this->applyTourSort($builder, $sortBy),
            $config['sort_by'] ?? 'created_at',
        );
    }

    /**
     * @param  array<string, mixed>  $config
     */
    public function fetchPosts(array $config, int $limit): Collection
    {
        if (! ($config['enabled'] ?? true)) {
            return collect();
        }

        $query = Post::published()->with(['user', 'categories', 'tags']);

        if (! empty($config['category_id'])) {
            $query->whereHas('categories', fn (Builder $categoryQuery) => $categoryQuery->where('categories.id', $config['category_id']));
        }

        return $this->mergeManualAndAutomatic(
            $query,
            $config['ordered_ids'] ?? [],
            $limit,
            fn (Builder $builder, string $sortBy) => $this->applyPostSort($builder, $sortBy),
            $config['sort_by'] ?? 'published_at',
        );
    }

    /**
     * @param  array<string, mixed>  $config
     */
    public function formatCompanionReviewsForApi(array $config, int $limit): \Illuminate\Http\Resources\Json\AnonymousResourceCollection|Collection
    {
        if (($config['source'] ?? 'static') === 'real') {
            return $this->fetchRealReviewsAsCompanionFormat($config, $limit)->map(fn (object $item): array => [
                'id' => $item->id,
                'name' => $item->name,
                'avatar' => $item->avatar,
                'rating' => $item->rating,
                'comment' => $item->comment,
                'created_at' => $item->created_at?->format('Y-m-d H:i:s'),
            ]);
        }

        return CompanionReviewResource::collection(
            $this->fetchStaticCompanionReviews($config, $limit),
        );
    }

    /**
     * @param  array<string, mixed>  $config
     */
    public function fetchCompanionReviews(array $config, int $limit): Collection
    {
        if (($config['source'] ?? 'static') === 'real') {
            return $this->fetchRealReviewsAsCompanionFormat($config, $limit);
        }

        return $this->fetchStaticCompanionReviews($config, $limit);
    }

    /**
     * @param  array<string, mixed>  $config
     */
    protected function fetchStaticCompanionReviews(array $config, int $limit): Collection
    {
        if (! ($config['enabled'] ?? true)) {
            return collect();
        }

        $query = CompanionReview::query()->active();

        return $this->mergeManualAndAutomatic(
            $query,
            $config['ordered_ids'] ?? [],
            $limit,
            fn (Builder $builder, string $sortBy) => $this->applyReviewSort($builder, $sortBy),
            $config['sort_by'] ?? 'created_at',
        );
    }

    /**
     * @param  array<string, mixed>  $config
     * @return array<int, array<string, mixed>>
     */
    public function buildHomeStats(array $config): array
    {
        $homeStatsConfig = config('home_stats', []);

        $accommodationsCount = $config['accommodations_count'] ?? $homeStatsConfig['accommodations_count'] ?? null;
        $toursCount = $config['tours_count'] ?? $homeStatsConfig['tours_count'] ?? null;
        $guidesCount = $config['guides_count'] ?? $homeStatsConfig['guides_count'] ?? null;
        $customersCount = $config['customers_count'] ?? $homeStatsConfig['customers_count'] ?? null;

        return [
            [
                'key' => 'accommodations',
                'count' => $accommodationsCount ?? Accommodation::query()
                    ->where('status', 1)
                    ->where('status_step', 'published')
                    ->count(),
                'title' => 'اقامتگاه',
                'suffix' => '+',
            ],
            [
                'key' => 'successful_tours',
                'count' => $toursCount ?? Tour::query()->count(),
                'title' => 'تور موفق',
                'suffix' => '+',
            ],
            [
                'key' => 'tour_guides',
                'count' => $guidesCount ?? \App\Models\Passenger::tourLeader()->count(),
                'title' => 'راهنمای تور',
                'suffix' => '+',
            ],
            [
                'key' => 'loyal_customers',
                'count' => $customersCount ?? \App\Models\Passenger::traveler()->count(),
                'title' => 'مشتری وفادار',
                'suffix' => '+',
            ],
        ];
    }

    /**
     * @param  array<string, mixed>  $config
     * @return array<string, mixed>|null
     */
    public function buildRegistrationBanner(array $config): ?array
    {
        if (! ($config['enabled'] ?? true)) {
            return null;
        }

        $banner = $this->resolveBanner($config);

        if (! $banner) {
            return null;
        }

        return [
            'id' => $banner->id,
            'title' => $banner->title,
            'description' => $banner->description,
            'image_desktop' => $banner->image_desktop ? asset('storage/'.$banner->image_desktop) : null,
            'image_mobile' => $banner->image_mobile ? asset('storage/'.$banner->image_mobile) : null,
        ];
    }

    /**
     * @param  array<string, mixed>  $config
     */
    public function buildAdvertisementsBanner(array $config): ?BannerResource
    {
        if (! ($config['enabled'] ?? true)) {
            return null;
        }

        $banner = $this->resolveBanner($config);

        return $banner ? new BannerResource($banner) : null;
    }

    /**
     * @param  array<string, mixed>  $config
     * @return array<int, array<string, mixed>>
     */
    public function buildPopularProvinces(array $config): array
    {
        if (! ($config['enabled'] ?? true)) {
            return [];
        }

        $limit = (int) ($config['limit'] ?? 6);
        $provinces = $this->fetchPopularProvinces($config, $limit);

        $accommodationCounts = Accommodation::query()
            ->selectRaw('province_id, COUNT(*) as accommodations_count')
            ->where('status', 1)
            ->where('status_step', 'published')
            ->groupBy('province_id')
            ->pluck('accommodations_count', 'province_id');

        return $provinces->map(function (Province $province) use ($accommodationCounts): array {
            $cityIds = $province->cities->pluck('id')->toArray();

            $toursCount = Tour::query()->where(function (Builder $query) use ($cityIds): void {
                foreach ($cityIds as $cityId) {
                    $query->orWhereJsonContains('destination_city_id', $cityId);
                }
            })->count();

            return [
                'id' => $province->id,
                'name' => $province->name,
                'url' => url('/accommodations/province/'.$province->id),
                'slug' => Str::slug($province->name),
                'accommodations_count' => (int) ($accommodationCounts[$province->id] ?? 0),
                'tours_count' => $toursCount,
            ];
        })->values()->all();
    }

    /**
     * @param  array<string, mixed>  $config
     */
    public function fetchPopularProvinces(array $config, int $limit): Collection
    {
        $query = Province::query()->with('cities');

        $provinceIds = $config['province_ids'] ?? [];
        if (! empty($provinceIds)) {
            $query->whereIn('id', $provinceIds);
        }

        return $this->mergeManualAndAutomatic(
            $query,
            $config['ordered_ids'] ?? [],
            $limit,
            fn (Builder $builder, string $sortBy) => $builder->orderBy('name'),
            'name',
        );
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function searchAccommodationsForManager(string $search, int $limit = 12, array $provinceIds = []): array
    {
        $items = $this->publishedAccommodationQuery()
            ->with($this->accommodationRelations())
            ->when(! empty($provinceIds), fn (Builder $query) => $query->whereIn('province_id', $provinceIds))
            ->when($search !== '', function (Builder $query) use ($search): void {
                $query->where(function (Builder $inner) use ($search): void {
                    $inner->where('name', 'like', "%{$search}%")
                        ->orWhere('id', $search);
                });
            })
            ->latest()
            ->limit($limit)
            ->get();

        return $items->map(fn (Accommodation $accommodation): array => $this->mapAccommodationSearchResult($accommodation))->all();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function searchToursForManager(string $search, int $limit = 12): array
    {
        $items = Tour::query()
            ->with(['origin_city', 'images'])
            ->where('status', 1)
            ->when($search !== '', function (Builder $query) use ($search): void {
                $query->where(function (Builder $inner) use ($search): void {
                    $inner->where('title', 'like', "%{$search}%")
                        ->orWhere('id', $search);
                });
            })
            ->latest()
            ->limit($limit)
            ->get();

        return $items->map(fn (Tour $tour): array => [
            'id' => $tour->id,
            'name' => $tour->title,
            'province' => $tour->origin_city?->name,
            'city' => null,
            'image' => $tour->main_images ? asset('storage/'.$tour->main_images) : null,
            'admin_url' => \App\Filament\Resources\TourResource::getUrl('edit', ['record' => $tour->id]),
        ])->all();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function searchPostsForManager(string $search, int $limit = 12): array
    {
        $items = Post::published()
            ->with('categories')
            ->when($search !== '', function (Builder $query) use ($search): void {
                $query->where(function (Builder $inner) use ($search): void {
                    $inner->where('title', 'like', "%{$search}%")
                        ->orWhere('id', $search);
                });
            })
            ->limit($limit)
            ->get();

        return $items->map(fn (Post $post): array => [
            'id' => $post->id,
            'name' => $post->title,
            'province' => $post->categories->pluck('name')->first(),
            'city' => null,
            'image' => $post->cover_photo_path ? asset('storage/'.$post->cover_photo_path) : null,
        ])->all();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function searchReviewsForManager(string $search, string $source, int $limit = 12): array
    {
        if ($source === 'real') {
            $items = Review::query()
                ->where('status', Review::STATUS_APPROVED)
                ->where('reviewable_type', Accommodation::class)
                ->with(['passenger', 'reviewable'])
                ->when($search !== '', function (Builder $query) use ($search): void {
                    $query->where(function (Builder $inner) use ($search): void {
                        $inner->where('message', 'like', "%{$search}%")
                            ->orWhere('id', $search)
                            ->orWhereHas('passenger', fn (Builder $passengerQuery) => $passengerQuery->where('full_name', 'like', "%{$search}%"))
                            ->orWhereHas('reviewable', fn (Builder $accommodationQuery) => $accommodationQuery->where('name', 'like', "%{$search}%"));
                    });
                })
                ->latest()
                ->limit($limit)
                ->get();

            return $items->map(function (Review $review): array {
                $mapped = $this->mapReviewToCompanionObject($review);

                return [
                    'id' => $mapped->id,
                    'name' => $mapped->name,
                    'province' => $review->reviewable?->name,
                    'city' => '★ '.$mapped->rating,
                    'image' => $mapped->avatar,
                ];
            })->all();
        }

        $items = CompanionReview::query()
            ->active()
            ->when($search !== '', function (Builder $query) use ($search): void {
                $query->where(function (Builder $inner) use ($search): void {
                    $inner->where('name', 'like', "%{$search}%")
                        ->orWhere('comment', 'like', "%{$search}%")
                        ->orWhere('id', $search);
                });
            })
            ->latest()
            ->limit($limit)
            ->get();

        return $items->map(fn (CompanionReview $review): array => [
            'id' => $review->id,
            'name' => $review->name,
            'province' => '★ '.$review->rating,
            'city' => str($review->comment)->limit(40),
            'image' => $review->avatar ? asset('storage/'.$review->avatar) : null,
        ])->all();
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function searchProvincesForManager(string $search, int $limit = 12): array
    {
        $items = Province::query()
            ->when($search !== '', fn (Builder $query) => $query->where('name', 'like', "%{$search}%"))
            ->orderBy('name')
            ->limit($limit)
            ->get();

        return $items->map(fn (Province $province): array => [
            'id' => $province->id,
            'name' => $province->name,
            'province' => 'استان',
            'city' => null,
            'image' => null,
        ])->all();
    }

    /**
     * @return array<string, mixed>
     */
    protected function mapAccommodationSearchResult(Accommodation $accommodation): array
    {
        return [
            'id' => $accommodation->id,
            'name' => $accommodation->name,
            'province' => $accommodation->province?->name,
            'city' => $accommodation->city?->name,
            'image' => $this->resolveAccommodationImageUrl($accommodation),
            'admin_url' => \App\Filament\Resources\AccommodationResource::getUrl('edit', ['record' => $accommodation->id]),
        ];
    }

    /**
     * @param  array<string, mixed>  $config
     * @return array<string, mixed>|null
     */
    public function previewBanner(array $config): ?array
    {
        $banner = $this->resolveBanner($config);

        if (! $banner) {
            return null;
        }

        return [
            'id' => $banner->id,
            'title' => $banner->title,
            'description' => $banner->description,
            'image_desktop' => $banner->image_desktop ? asset('storage/'.$banner->image_desktop) : null,
            'image_mobile' => $banner->image_mobile ? asset('storage/'.$banner->image_mobile) : null,
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function searchItemsForSection(string $sectionKey, array $sectionConfig, string $search, int $limit = 12): array
    {
        $type = HomePageSectionDefaults::sectionMeta($sectionKey)['type'];

        return match ($type) {
            'accommodation' => $this->searchAccommodationsForManager(
                $search,
                $limit,
                $sectionConfig['province_ids'] ?? [],
            ),
            'tour' => $this->searchToursForManager($search, $limit),
            'posts' => $this->searchPostsForManager($search, $limit),
            'reviews' => $this->searchReviewsForManager($search, $sectionConfig['source'] ?? 'static', $limit),
            'provinces' => $this->searchProvincesForManager($search, $limit),
            default => [],
        };
    }

    /**
     * @param  array<string, mixed>  $sectionConfig
     * @return array<int, array<string, mixed>>
     */
    public function previewSectionItems(string $sectionKey, array $sectionConfig, int $fallbackLimit = 6): array
    {
        $limit = (int) ($sectionConfig['limit'] ?? $fallbackLimit);

        return match (HomePageSectionDefaults::sectionMeta($sectionKey)['type']) {
            'accommodation' => $this->fetchAccommodations($sectionConfig, $limit)
                ->map(fn (Accommodation $item): array => [
                    'id' => $item->id,
                    'title' => $item->name,
                    'subtitle' => trim(($item->province?->name ?? '').' · '.($item->city?->name ?? ''), ' ·'),
                    'image' => $this->resolveAccommodationImageUrl($item),
                    'admin_url' => \App\Filament\Resources\AccommodationResource::getUrl('edit', ['record' => $item->id]),
                ])->values()->all(),
            'tour' => $this->fetchTours($sectionConfig, $limit)
                ->map(fn (Tour $item): array => [
                    'id' => $item->id,
                    'title' => $item->title,
                    'subtitle' => $item->origin_city?->name,
                    'image' => $item->main_images ? asset('storage/'.$item->main_images) : null,
                    'admin_url' => \App\Filament\Resources\TourResource::getUrl('edit', ['record' => $item->id]),
                ])->values()->all(),
            'posts' => $this->fetchPosts($sectionConfig, $limit)
                ->map(fn (Post $item): array => [
                    'id' => $item->id,
                    'title' => $item->title,
                    'subtitle' => $item->categories->pluck('name')->join('، '),
                    'image' => $item->cover_photo_path ? asset('storage/'.$item->cover_photo_path) : null,
                ])->values()->all(),
            'reviews' => $this->fetchCompanionReviews($sectionConfig, $limit)
                ->map(function ($item): array {
                    if ($item instanceof CompanionReview) {
                        return [
                            'id' => $item->id,
                            'title' => $item->name,
                            'subtitle' => str($item->comment)->limit(80),
                            'image' => $item->avatar ? asset('storage/'.$item->avatar) : null,
                            'rating' => $item->rating,
                        ];
                    }

                    return [
                        'id' => $item->id,
                        'title' => $item->name,
                        'subtitle' => str($item->comment)->limit(80),
                        'image' => $item->avatar,
                        'rating' => $item->rating,
                    ];
                })->values()->all(),
            'provinces' => $this->fetchPopularProvinces($sectionConfig, $limit)
                ->map(fn (Province $province): array => [
                    'id' => $province->id,
                    'title' => $province->name,
                    'subtitle' => 'استان مقصد',
                    'image' => null,
                ])->values()->all(),
            'banner' => [],
            default => [],
        };
    }

    /**
     * @param  array<string, mixed>  $sectionConfig
     * @return array<string, mixed>
     */
    public function previewSectionBlock(string $sectionKey, array $sectionConfig, int $fallbackLimit = 6): array
    {
        $meta = HomePageSectionDefaults::sectionMeta($sectionKey);

        $block = [
            'key' => $sectionKey,
            'label' => $sectionConfig['label'] ?? $meta['label'],
            'icon' => $sectionConfig['icon'] ?? $meta['icon'],
            'type' => $meta['type'],
            'preview_type' => $meta['preview_type'],
            'enabled' => $sectionConfig['enabled'] ?? true,
            'limit' => $sectionConfig['limit'] ?? $fallbackLimit,
            'items' => [],
            'stats' => [],
            'banner' => null,
        ];

        if ($meta['preview_type'] === 'stats') {
            $block['stats'] = $this->buildHomeStats($sectionConfig);
        } elseif ($meta['preview_type'] === 'banner') {
            $block['banner'] = $this->previewBanner($sectionConfig);
        } elseif (in_array($meta['preview_type'], ['list', 'reviews', 'provinces'], true)) {
            $block['items'] = $this->previewSectionItems($sectionKey, $sectionConfig, $fallbackLimit);
        }

        return $block;
    }

    /**
     * @param  array<string, mixed>  $config
     */
    protected function resolveBanner(array $config): ?Banner
    {
        if (! empty($config['banner_id'])) {
            return Banner::query()
                ->where('id', $config['banner_id'])
                ->where('is_active', true)
                ->first();
        }

        $query = Banner::query()->where('is_active', true);

        if (! empty($config['banner_type'])) {
            $query->where('type', $config['banner_type']);
        }

        if (! empty($config['position'])) {
            $query->where('position', $config['position']);
        }

        return $query->latest()->first();
    }

    /**
     * @param  array<string, mixed>  $config
     */
    protected function applyAccommodationFilters(Builder $query, array $config): void
    {
        $provinceIds = $config['province_ids'] ?? [];

        if (! empty($provinceIds)) {
            $query->whereIn('province_id', $provinceIds);
        }

        if (! empty($config['city_id'])) {
            $query->where('city_id', $config['city_id']);
        }

        if (array_key_exists('requires_approval', $config) && $config['requires_approval'] !== null) {
            $query->where('requires_approval', (bool) $config['requires_approval']);
        }
    }

    protected function applyAccommodationSort(Builder $query, string $sortBy, array $config): Builder
    {
        if (($config['has_discount'] ?? false) && $sortBy === 'discount') {
            return $query->orderByDesc('max_discount_percent');
        }

        if (in_array($sortBy, ['reservations', 'popular'], true)) {
            return $query
                ->addSelect([
                    'reservations_count' => AccommodationReservation::query()
                        ->selectRaw('count(*)')
                        ->whereColumn('accommodation_id', 'accommodations.id')
                        ->where('status', 'paid'),
                ])
                ->orderByDesc('reservations_count');
        }

        return $query->orderByDesc('created_at');
    }

    protected function applyTourSort(Builder $query, string $sortBy): Builder
    {
        if ($sortBy === 'reservations') {
            return $query
                ->withCount(['reservations as reservations_count' => fn (Builder $reservationQuery) => $reservationQuery->where('status', 'paid')])
                ->orderByDesc('reservations_count');
        }

        return $query->orderByDesc('created_at');
    }

    protected function applyPostSort(Builder $query, string $sortBy): Builder
    {
        return $query->orderByDesc($sortBy === 'created_at' ? 'created_at' : 'published_at');
    }

    protected function applyReviewSort(Builder $query, string $sortBy): Builder
    {
        return $query->orderByDesc($sortBy === 'rating' ? 'rating' : 'created_at');
    }

    /**
     * @param  array<string, mixed>  $config
     */
    protected function fetchRealReviewsAsCompanionFormat(array $config, int $limit): Collection
    {
        $query = Review::query()
            ->where('status', Review::STATUS_APPROVED)
            ->where('reviewable_type', Accommodation::class)
            ->with(['passenger', 'reviewable']);

        if (! empty($config['passenger_id'])) {
            $query->where('passenger_id', $config['passenger_id']);
        }

        if (! empty($config['accommodation_id'])) {
            $query->where('reviewable_id', $config['accommodation_id']);
        }

        if (! empty($config['min_rating'])) {
            $query->where('overall_rating', '>=', (int) $config['min_rating']);
        }

        $orderedIds = $config['ordered_ids'] ?? [];

        $manual = collect();
        if (! empty($orderedIds)) {
            $manual = Review::query()
                ->whereIn('id', $orderedIds)
                ->where('status', Review::STATUS_APPROVED)
                ->with(['passenger', 'reviewable'])
                ->get()
                ->sortBy(fn (Review $review): int|false => array_search($review->id, $orderedIds, true))
                ->map(fn (Review $review) => $this->mapReviewToCompanionObject($review));
        }

        $remaining = $limit - $manual->count();
        if ($remaining > 0) {
            $this->applyReviewSort($query, $config['sort_by'] ?? 'created_at');

            $auto = $query
                ->when($manual->isNotEmpty(), fn (Builder $builder) => $builder->whereNotIn('id', $manual->pluck('id')))
                ->limit($remaining)
                ->get()
                ->map(fn (Review $review) => $this->mapReviewToCompanionObject($review));

            return $manual->merge($auto)->take($limit)->values();
        }

        return $manual->take($limit)->values();
    }

    protected function mapReviewToCompanionObject(Review $review): object
    {
        $name = $review->is_anonymous
            ? 'کاربر مهمان'
            : ($review->passenger?->full_name ?? 'کاربر مهمان');

        $avatar = $review->is_anonymous
            ? null
            : ($review->passenger?->avatar ? asset($review->passenger->avatar) : null);

        return (object) [
            'id' => $review->id,
            'name' => $name,
            'avatar' => $avatar,
            'rating' => (int) $review->overall_rating,
            'comment' => $review->message,
            'created_at' => $review->created_at,
        ];
    }

    /**
     * @param  callable(Builder, string): Builder  $applySort
     */
    protected function mergeManualAndAutomatic(
        Builder $query,
        array $orderedIds,
        int $limit,
        callable $applySort,
        string $sortBy,
    ): Collection {
        $manual = collect();

        if (! empty($orderedIds)) {
            $table = $query->getModel()->getTable();
            $manual = (clone $query)
                ->whereIn("{$table}.id", $orderedIds)
                ->get()
                ->sortBy(fn ($model): int|false => array_search($model->id, $orderedIds, true))
                ->values();
        }

        $remaining = $limit - $manual->count();

        if ($remaining <= 0) {
            return $manual->take($limit)->values();
        }

        $autoQuery = clone $query;

        if ($manual->isNotEmpty()) {
            $autoQuery->whereNotIn($query->getModel()->getTable().'.id', $manual->pluck('id'));
        }

        $applySort($autoQuery, $sortBy);

        return $manual
            ->merge($autoQuery->limit($remaining)->get())
            ->take($limit)
            ->values();
    }

    protected function publishedAccommodationQuery(): Builder
    {
        return Accommodation::query()
            ->where('status', 1)
            ->where('status_step', 'published');
    }

    /**
     * @param  array<string, mixed>  $config
     * @return array<int, mixed>
     */
    protected function resolveAccommodationImageUrl(Accommodation $accommodation): ?string
    {
        $images = $accommodation->relationLoaded('images')
            ? $accommodation->images
            : $accommodation->images()->orderByDesc('is_main')->orderBy('order')->get();

        $image = $images->firstWhere('is_main', true) ?? $images->first();

        if (! $image?->image) {
            return null;
        }

        return asset('storage/'.$image->image);
    }

    /**
     * @param  array<string, mixed>  $config
     * @return array<int, mixed>
     */
    protected function accommodationRelations(array $config = []): array
    {
        $relations = [
            'province',
            'city',
            'images' => fn ($query) => $query->orderByDesc('is_main')->orderBy('order')->limit(3),
        ];

        if ($config['has_discount'] ?? false) {
            $relations[] = 'discountRules';
        }

        return $relations;
    }
}
