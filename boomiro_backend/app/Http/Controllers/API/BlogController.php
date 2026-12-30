<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Resources\AccommodationResource;
use App\Http\Resources\PostDetailResource;
use App\Http\Resources\PostResource;
use App\Http\Resources\TourCardResource;
use App\Models\Accommodation;
use App\Models\Location\City;
use App\Models\Tour;
use Firefly\FilamentBlog\Enums\PostStatus;
use Firefly\FilamentBlog\Models\Category;
use Firefly\FilamentBlog\Models\Post;
use Firefly\FilamentBlog\Models\Tag;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class BlogController extends Controller
{
    /**
     * لندینگ / لیست پست‌های منتشرشده بلاگ
     */
    public function index(Request $request): AnonymousResourceCollection|JsonResponse
    {
        $validated = $request->validate([
            'per_page' => 'nullable|integer|min:1|max:50',
            'page' => 'nullable|integer|min:1',
            'category_id' => 'nullable|integer',
            'category_slug' => 'nullable|string|max:255',
            'tag_id' => 'nullable|integer',
            'tag_slug' => 'nullable|string|max:255',
            'province_id' => 'nullable|integer',
        ]);

        $perPage = (int) ($validated['per_page'] ?? 12);

        $posts = $this->basePublishedQuery()
            ->when(
                ! empty($validated['category_id']),
                fn (Builder $query) => $query->whereHas(
                    'categories',
                    fn (Builder $categoryQuery) => $categoryQuery->where('id', $validated['category_id'])
                )
            )
            ->when(
                ! empty($validated['category_slug']),
                fn (Builder $query) => $query->whereHas(
                    'categories',
                    fn (Builder $categoryQuery) => $categoryQuery->where('slug', $validated['category_slug'])
                )
            )
            ->when(
                ! empty($validated['tag_id']),
                fn (Builder $query) => $query->whereHas(
                    'tags',
                    fn (Builder $tagQuery) => $tagQuery->where('id', $validated['tag_id'])
                )
            )
            ->when(
                ! empty($validated['tag_slug']),
                fn (Builder $query) => $query->whereHas(
                    'tags',
                    fn (Builder $tagQuery) => $tagQuery->where('slug', $validated['tag_slug'])
                )
            )
            ->when(
                ! empty($validated['province_id']),
                fn (Builder $query) => $query->where('province_id', $validated['province_id'])
            )
            ->paginate($perPage);

        return PostResource::collection($posts)->additional([
            'ok' => true,
            'meta_extra' => [
                'filters' => [
                    'category_id' => $validated['category_id'] ?? null,
                    'category_slug' => $validated['category_slug'] ?? null,
                    'tag_id' => $validated['tag_id'] ?? null,
                    'tag_slug' => $validated['tag_slug'] ?? null,
                    'province_id' => $validated['province_id'] ?? null,
                ],
            ],
        ]);
    }

    /**
     * لندینگ بلاگ: پست‌های اخیر + دسته‌ها + تگ‌ها + پست‌های ویژه استان‌ها
     */
    public function landing(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'posts_limit' => 'nullable|integer|min:1|max:24',
            'categories_limit' => 'nullable|integer|min:1|max:50',
            'tags_limit' => 'nullable|integer|min:1|max:50',
            'province_id' => 'nullable|integer',
        ]);

        $postsLimit = (int) ($validated['posts_limit'] ?? 8);
        $categoriesLimit = (int) ($validated['categories_limit'] ?? 12);
        $tagsLimit = (int) ($validated['tags_limit'] ?? 12);

        $latestPosts = $this->basePublishedQuery()
            ->when(
                ! empty($validated['province_id']),
                fn (Builder $query) => $query->where('province_id', $validated['province_id'])
            )
            ->limit($postsLimit)
            ->get();

        $categories = Category::query()
            ->withCount(['posts' => fn (Builder $query) => $query->where('status', PostStatus::PUBLISHED)])
            ->orderByDesc('posts_count')
            ->limit($categoriesLimit)
            ->get()
            ->map(fn (Category $category) => [
                'id' => $category->id,
                'name' => $category->name,
                'slug' => $category->slug,
                'cover_image' => $category->cover_image
                    ? asset('storage/'.$category->cover_image)
                    : null,
                'posts_count' => $category->posts_count,
            ]);

        $tags = Tag::query()
            ->withCount(['posts' => fn (Builder $query) => $query->where('status', PostStatus::PUBLISHED)])
            ->orderByDesc('posts_count')
            ->limit($tagsLimit)
            ->get()
            ->map(fn (Tag $tag) => [
                'id' => $tag->id,
                'name' => $tag->name,
                'slug' => $tag->slug,
                'posts_count' => $tag->posts_count,
            ]);

        return response()->json([
            'ok' => true,
            'data' => [
                'latest_posts' => PostResource::collection($latestPosts),
                'categories' => $categories,
                'tags' => $tags,
            ],
        ]);
    }

    /**
     * جستجوی پست‌ها
     */
    public function search(Request $request): AnonymousResourceCollection
    {
        $validated = $request->validate([
            'q' => 'nullable|string|max:255',
            'keyword' => 'nullable|string|max:255',
            'per_page' => 'nullable|integer|min:1|max:50',
            'category_id' => 'nullable|integer',
            'province_id' => 'nullable|integer',
            'tag_id' => 'nullable|integer',
        ]);

        $keyword = trim((string) ($validated['q'] ?? $validated['keyword'] ?? ''));
        $perPage = (int) ($validated['per_page'] ?? 12);

        $posts = $this->basePublishedQuery()
            ->when($keyword !== '', function (Builder $query) use ($keyword): void {
                $query->where(function (Builder $inner) use ($keyword): void {
                    $inner->where('title', 'like', "%{$keyword}%")
                        ->orWhere('sub_title', 'like', "%{$keyword}%")
                        ->orWhere('body', 'like', "%{$keyword}%")
                        ->orWhere('slug', 'like', "%{$keyword}%");
                });
            })
            ->when(
                ! empty($validated['category_id']),
                fn (Builder $query) => $query->whereHas(
                    'categories',
                    fn (Builder $categoryQuery) => $categoryQuery->where('id', $validated['category_id'])
                )
            )
            ->when(
                ! empty($validated['tag_id']),
                fn (Builder $query) => $query->whereHas(
                    'tags',
                    fn (Builder $tagQuery) => $tagQuery->where('id', $validated['tag_id'])
                )
            )
            ->when(
                ! empty($validated['province_id']),
                fn (Builder $query) => $query->where('province_id', $validated['province_id'])
            )
            ->paginate($perPage);

        return PostResource::collection($posts)->additional([
            'ok' => true,
            'meta_extra' => [
                'q' => $keyword !== '' ? $keyword : null,
            ],
        ]);
    }

    /**
     * جزئیات یک پست (slug یا id) + مرتبط‌ها + اقامتگاه/تور برتر استان
     */
    public function show(Request $request, string $slugOrId): JsonResponse
    {
        $validated = $request->validate([
            'related_limit' => 'nullable|integer|min:0|max:12',
            'accommodations_limit' => 'nullable|integer|min:0|max:12',
            'tours_limit' => 'nullable|integer|min:0|max:12',
            'include_related' => 'nullable|boolean',
            'include_accommodations' => 'nullable|boolean',
            'include_tours' => 'nullable|boolean',
            'include_province_posts' => 'nullable|boolean',
            'province_posts_limit' => 'nullable|integer|min:0|max:12',
        ]);

        $post = $this->basePublishedQuery()
            ->with(['seoDetail'])
            ->where(function (Builder $query) use ($slugOrId): void {
                $query->where('slug', $slugOrId);

                if (ctype_digit($slugOrId)) {
                    $query->orWhere('id', (int) $slugOrId);
                }
            })
            ->first();

        if (! $post) {
            return response()->json([
                'ok' => false,
                'message' => 'پست مورد نظر یافت نشد.',
            ], 404);
        }

        $includeRelated = $request->boolean('include_related', true);
        $includeAccommodations = $request->boolean('include_accommodations', true);
        $includeTours = $request->boolean('include_tours', true);
        $includeProvincePosts = $request->boolean('include_province_posts', true);

        $relatedLimit = (int) ($validated['related_limit'] ?? 3);
        $accommodationsLimit = (int) ($validated['accommodations_limit'] ?? 3);
        $toursLimit = (int) ($validated['tours_limit'] ?? 1);
        $provincePostsLimit = (int) ($validated['province_posts_limit'] ?? 3);

        $relatedPosts = $includeRelated && $relatedLimit > 0
            ? $this->relatedPosts($post, $relatedLimit)
            : collect();

        $topAccommodations = $includeAccommodations && $accommodationsLimit > 0 && $post->province_id
            ? $this->topAccommodationsForProvince((int) $post->province_id, $accommodationsLimit)
            : collect();

        $topTours = $includeTours && $toursLimit > 0 && $post->province_id
            ? $this->topToursForProvince((int) $post->province_id, $toursLimit)
            : collect();

        $provincePosts = $includeProvincePosts && $provincePostsLimit > 0 && $post->province_id
            ? $this->basePublishedQuery()
                ->where('province_id', $post->province_id)
                ->where('id', '!=', $post->id)
                ->limit($provincePostsLimit)
                ->get()
            : collect();

        return response()->json([
            'ok' => true,
            'data' => [
                'post' => new PostDetailResource($post),
                'related_posts' => PostResource::collection($relatedPosts),
                'province_posts' => PostResource::collection($provincePosts),
                'top_accommodations' => AccommodationResource::collection($topAccommodations),
                'top_tours' => TourCardResource::collection($topTours),
                'top_tour' => $topTours->isNotEmpty()
                    ? new TourCardResource($topTours->first())
                    : null,
            ],
            'meta' => [
                'related_limit' => $relatedLimit,
                'accommodations_limit' => $accommodationsLimit,
                'tours_limit' => $toursLimit,
                'province_posts_limit' => $provincePostsLimit,
                'province_id' => $post->province_id,
            ],
        ]);
    }

    private function basePublishedQuery(): Builder
    {
        return Post::published()
            ->with(['user', 'categories', 'tags', 'province']);
    }

    private function relatedPosts(Post $post, int $limit)
    {
        $categoryIds = $post->categories->pluck('id');

        if ($categoryIds->isEmpty()) {
            return $this->basePublishedQuery()
                ->where('id', '!=', $post->id)
                ->when(
                    $post->province_id,
                    fn (Builder $query) => $query->where('province_id', $post->province_id)
                )
                ->limit($limit)
                ->get();
        }

        return $this->basePublishedQuery()
            ->where('id', '!=', $post->id)
            ->whereHas(
                'categories',
                fn (Builder $query) => $query->whereIn(
                    config('filamentblog.tables.prefix').'categories.id',
                    $categoryIds
                )
            )
            ->limit($limit)
            ->get();
    }

    private function topAccommodationsForProvince(int $provinceId, int $limit)
    {
        return Accommodation::query()
            ->where('status', 1)
            ->where('status_step', 'published')
            ->where('province_id', $provinceId)
            ->with([
                'province',
                'city',
                'boombaan',
                'images' => fn ($query) => $query->where('is_main', 1)->limit(1),
            ])
            ->withAvg('reviews as average_rating', 'overall_rating')
            ->withCount(['reviews' => fn (Builder $query) => $query->where('is_approved', 1)])
            ->orderByDesc('average_rating')
            ->orderByDesc('reviews_count')
            ->orderByDesc('created_at')
            ->limit($limit)
            ->get();
    }

    private function topToursForProvince(int $provinceId, int $limit)
    {
        $cityIds = City::query()
            ->where('province_id', $provinceId)
            ->where('status', 1)
            ->pluck('id');

        if ($cityIds->isEmpty()) {
            return collect();
        }

        $query = Tour::query()
            ->with(['categories', 'origin_city', 'images', 'tourLeader'])
            ->where('status', 1)
            ->where(function (Builder $builder) use ($cityIds): void {
                $builder->whereIn('origin_city_id', $cityIds);

                foreach ($cityIds as $cityId) {
                    $builder->orWhereJsonContains('destination_city_id', (string) $cityId)
                        ->orWhereJsonContains('destination_city_id', (int) $cityId);
                }
            })
            ->withAvg('reviews as average_rating', 'overall_rating')
            ->withCount(['reviews' => fn (Builder $reviewQuery) => $reviewQuery->where('is_approved', 1)])
            ->orderByDesc('is_featured')
            ->orderByDesc('average_rating')
            ->orderByDesc('reviews_count')
            ->orderByDesc('created_at');

        return $query->limit($limit)->get();
    }
}
