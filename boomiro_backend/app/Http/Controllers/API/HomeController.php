<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Resources\AccommodationResource;
use App\Models\Accommodation;
use App\Services\HomePage\HomePageDataService;
use Firefly\FilamentBlog\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;
use App\Models\Location\Province;
use App\Models\Tour;

class HomeController extends Controller
{
    /**
     * برگرداندن تمامی داده‌های مورد نیاز صفحه اصلی
     */

    public function index(Request $request, HomePageDataService $homePageDataService)
    {
        $limit = (int) $request->input('limit', 6);

        if ($request->has('no_cache')) {
            $homePageDataService->forgetCache($limit);
        }

        $cacheKey = $homePageDataService->cacheKey($limit);
        $duration = now()->addHours($homePageDataService->cacheDurationHours());

        return Cache::remember($cacheKey, $duration, fn () => $homePageDataService->build($limit));
    }

    /**
     * جستجوی اقامتگاه‌ها بر اساس فیلترهای مختلف
     */
    public function searchAccommodations(Request $request): JsonResponse
    {
        $roomsCount = $request->input('rooms_count');
        $roomCapacity = $request->input('room_capacity');
        $cityId = $request->input('city_id');
        $limit = $request->input('limit', 12);

        $query = Accommodation::query()
            ->where('status', 1)
            ->where('status_step', 'published')
            ->with(['province', 'city', 'rooms', 'images' => function ($q) {
                $q->where('is_main', 1)->limit(1);
            }]);

        // فیلتر بر اساس شهر
        if ($cityId) {
            $query->where('city_id', $cityId);
        }

        // فیلتر بر اساس تعداد اتاق و ظرفیت
        if ($roomsCount || $roomCapacity) {
            $query->whereHas('rooms', function ($roomQuery) use ($roomsCount, $roomCapacity) {
                if ($roomsCount) {
                    // حداقل تعداد اتاق مورد نظر موجود باشد
                    $roomQuery->havingRaw('SUM(count) >= ?', [$roomsCount]);
                }
                if ($roomCapacity) {
                    // حداقل یک اتاق با ظرفیت مورد نظر موجود باشد
                    $roomQuery->where('max_capacity', '>=', $roomCapacity);
                }
            });
        }

        $accommodations = $query->latest()->limit($limit)->get();

        return response()->json([
            'success' => true,
            'data' => AccommodationResource::collection($accommodations),
            'count' => $accommodations->count()
        ]);
    }

    public function getFooterData(): JsonResponse
    {
        $cacheKey = 'footer_data';
        $cacheDuration = config('footer.cache_duration', 12);

        $data = Cache::remember($cacheKey, now()->addHours($cacheDuration), function () {
            // دسته‌بندی‌های بلاگ
            $blogCategories = Category::select('id', 'name', 'slug')
                ->get()
                ->map(function ($category) {
                    return [
                        'id' => $category->id,
                        'name' => $category->name,
                        'url' => route('filamentblog.category.post', ['category' => $category->slug]),
                        'slug' => $category->slug,
                    ];
                });

            // دسته‌بندی‌های تور
            $tourCategories = \App\Models\TourCategory::select('id', 'name')
                ->get()
                ->map(function ($category) {
                    return [
                        'id' => $category->id,
                        'name' => $category->name,
                        'url' => url('/tours/category/' . $category->id),
                        'slug' => Str::slug($category->name),
                    ];
                });

            // استان‌های پرطرفدار (شمالی و جنوبی)
            $popularProvinces = Province::whereIn('id', [13, 15, 17, 54, 77, 61, 76])
                ->select('id', 'name')
                ->get()
                ->map(function ($province) {
                    return [
                        'id' => $province->id,
                        'name' => $province->name,
                        'url' => url('/accommodations/province/' . $province->id),
                        'slug' => Str::slug($province->name),
                    ];
                });

            // لینک‌های مهم سایت از کانفیگ
            $importantLinksConfig = config('footer.important_links', []);
            $importantLinks = collect($importantLinksConfig)
                ->filter(fn($link) => $link['enabled'] ?? true)
                ->map(function ($link, $key) {
                    return [
                        'name' => $link['name'],
                        'url' => url($link['url']),
                        'slug' => $key,
                    ];
                })
                ->values();

            // لینک‌های شبکه‌های اجتماعی از کانفیگ
            $socialLinksConfig = config('footer.social_links', []);
            $socialLinks = collect($socialLinksConfig)
                ->filter(fn($link) => $link['enabled'] ?? true)
                ->map(function ($link, $key) {
                    return [
                        'name' => $link['name'],
                        'url' => $link['url'],
                        'icon' => $link['icon'],
                        'slug' => $key,
                    ];
                })
                ->values();

            // اطلاعات تماس از کانفیگ
            $contactInfo = config('footer.contact_info', []);

            return [
                'blog_categories'   => $blogCategories,
                'tour_categories'   => $tourCategories,
                'popular_provinces' => $popularProvinces,
                'important_links'   => $importantLinks,
                'social_links'      => $socialLinks,
                'contact_info'      => $contactInfo,
            ];
        });

        return response()->json($data);
    }


    public function provinceStats(): JsonResponse
    {
        // جمع تعداد اقامتگاه‌ها به تفکیک استان
        $accommodationCounts = Accommodation::selectRaw('province_id, COUNT(*) as accommodations_count')
            ->groupBy('province_id')
            ->pluck('accommodations_count', 'province_id');

        // دریافت همه استان‌ها با شهرهای مرتبط
        $provinces = Province::with('cities')->get();

        $results = $provinces->map(function ($province) use ($accommodationCounts) {
            $cityIds = $province->cities->pluck('id')->toArray();

            // شمارش تورهایی که حداقل یکی از مقصدهایشان داخل شهرهای این استان باشد
            $toursCount = Tour::where(function ($query) use ($cityIds) {
                foreach ($cityIds as $cityId) {
                    $query->orWhereJsonContains('destination_city_id', $cityId);
                }
            })->count();

            return [
                'id' => $province->id,
                'name' => $province->name,
                'accommodations_count' => $accommodationCounts[$province->id] ?? 0,
                'tours_count' => $toursCount,
            ];
        });

        return response()->json($results);
    }

    /**
     * برگرداندن تمامی دسته‌بندی‌های بلاگ
     */
    public function getBlogCategories(): JsonResponse
    {
        $categories = Category::select('id', 'name', 'slug', 'description', 'cover_image')
            ->orderBy('name', 'asc')
            ->get()
            ->map(function ($category) {
                return [
                    'id' => $category->id,
                    'name' => $category->name,
                    'slug' => $category->slug,
                    'description' => $category->description,
                    'cover_image' => $category->cover_image ? asset('storage/' . $category->cover_image) : null,
                    'posts_count' => $category->posts()->published()->count(),
                    'url' => route('filamentblog.category.post', ['category' => $category->slug])
                ];
            });

        return response()->json([
            'success' => true,
            'data' => $categories,
            'count' => $categories->count()
        ]);
    }
}
