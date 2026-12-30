<?php

namespace App\Http\Controllers\API;

use App\Enums\AccommodationEnums;
use App\Http\Controllers\Controller;
use App\Http\Resources\AccommodationResource;
use App\Models\Accommodation;
use App\Models\Location\City;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class AccommodationController extends Controller
{
    /**
     * تعداد آیتم‌ها در هر صفحه
     */
    protected $perPage = 18;

    /**
     * دریافت اقامتگاه‌های شمال (استان‌های گیلان، مازندران و گلستان)
     */
    public function northAccommodations(Request $request)
    {
        $perPage = $request->input('per_page', $this->perPage);
        $page = $request->input('page', 1);

        $cacheKey = "north_accommodations_page_{$page}_per_{$perPage}";

        $accommodations = Cache::remember($cacheKey, now()->addHours(6), function () use ($perPage) {
            $northProvinces = [1, 2, 24]; // شناسه استان‌های شمالی (گیلان، مازندران، گلستان)

            return Accommodation::with(['province', 'city', 'images' => function ($query) {
                $query->where('is_main', 1)->limit(1);
            }])
                ->whereIn('province_id', $northProvinces)
                ->orderBy('created_at', 'desc')
                ->paginate($perPage);
        });

        return AccommodationResource::collection($accommodations);
    }

    /**
     * دریافت اقامتگاه‌های جنوب (استان‌های هرمزگان، بوشهر، خوزستان و سیستان و بلوچستان)
     */
    public function southAccommodations(Request $request)
    {
        $perPage = $request->input('per_page', $this->perPage);
        $page = $request->input('page', 1);

        $cacheKey = "south_accommodations_page_{$page}_per_{$perPage}";

        $accommodations = Cache::remember($cacheKey, now()->addHours(6), function () use ($perPage) {
            $southProvinces = [8, 18, 29, 16]; // شناسه استان‌های جنوبی (هرمزگان، بوشهر، خوزستان، سیستان و بلوچستان)

            return Accommodation::with(['province', 'city', 'images' => function ($query) {
                $query->where('is_main', 1)->limit(1);
            }])
                ->whereIn('province_id', $southProvinces)
                ->orderBy('created_at', 'desc')
                ->paginate($perPage);
        });

        return AccommodationResource::collection($accommodations);
    }

    /**
     * دریافت اقامتگاه‌های با رزرو فوری (بدون نیاز به تایید)
     */
    public function instantBookings(Request $request)
    {
        $perPage = $request->input('per_page', $this->perPage);
        $page = $request->input('page', 1);

        $cacheKey = "instant_bookings_page_{$page}_per_{$perPage}";

        $accommodations = Cache::remember($cacheKey, now()->addHours(6), function () use ($perPage) {
            return Accommodation::with(['province', 'city', 'images' => function ($query) {
                $query->where('is_main', 1)->limit(1);
            }])
                ->where('requires_approval', false)
                ->orderBy('created_at', 'desc')
                ->paginate($perPage);
        });

        return AccommodationResource::collection($accommodations);
    }

    /**
     * دریافت تمامی اقامتگاه‌های فعال
     */
    public function index(Request $request)
    {
        $perPage = $request->input('per_page', $this->perPage);

        $accommodations = Accommodation::with(['province', 'city', 'images' => function ($query) {
            $query->where('is_main', 1)->limit(1);
        }])
            ->where('status', 1)
            ->orderBy('created_at', 'desc')
            ->paginate($perPage);

        return AccommodationResource::collection($accommodations);
    }

    /**
     * دریافت جزئیات یک اقامتگاه
     */
    public function show($id)
    {
        $accommodation = Accommodation::with([
            'province',
            'city',
            'images',
            'boombaan',
            'rooms',
            'sleeping_spaces'
        ]) ->where('status_step', 'published')->findOrFail($id);

        return new AccommodationResource($accommodation);
    }

    /**
     * دریافت اقامتگاه‌های ویژه - فعلاً همان جدیدترین اقامتگاه‌ها
     */
    public function featured(Request $request)
    {
        $limit = $request->input('limit', 8);

        $cacheKey = "featured_accommodations_limit_{$limit}";

        $accommodations = Cache::remember($cacheKey, now()->addDay(), function () use ($limit) {
            return Accommodation::with(['province', 'city', 'images' => function ($query) {
                $query->where('is_main', 1)->limit(1);
            }])
                ->orderBy('created_at', 'desc')
                ->limit($limit)
                ->get();
        });

        return AccommodationResource::collection($accommodations);
    }
    public function accommodationFilters()
    {
        $cities = City::has('accommodations')->get(['id', 'name'])->map(function ($city) {
            return [
                'city_id' => $city->id,
                'label' => 'شهر ' . $city->name,
            ];
        });
        
        $accommodations = Accommodation::get(['id', 'name'])->map(function ($item) {
            $name = str_replace('اقامتگاه', '', $item->name);
            return [
                'accommodation_id' => $item->id,
                'label' => trim($name),
            ];
        });
        
        $cityAndAccommodation = $cities->merge($accommodations)->values();
        $typeCounts = Accommodation::selectRaw('type, COUNT(*) as count')
            ->groupBy('type')
            ->pluck('count', 'type');

        $types = collect(AccommodationEnums::TYPE)->map(function ($label, $key) use ($typeCounts) {
            return [
                'key' => $key,
                'label' => $label,
                'count' => $typeCounts[$key] ?? 0,
            ];
        })->values();
         $minPrice = DB::table('pricing_calendars')
            ->min('weekday_price');
        
        $maxPrice = DB::table('pricing_calendars')
            ->max('weekday_price');


        return response()->json([
            'city' => $cities,
            'accommodation' => $accommodations,
            'types' => $types,
            'area_types' => collect(AccommodationEnums::AreaType)->map(fn($v, $k) => ['id' => $k, 'label' => $v])->values(),
            'space_types' => collect(AccommodationEnums::SpaceType)->map(fn($v, $k) => ['key' => $k, 'label' => $v])->values(),
            'price_range' => [
                'min' => $minPrice,
                'max' => $maxPrice,
            ],
        ]);
    }
    public function searchAccommodations(Request $request)
    {
        $query = Accommodation::query();
         $multiFilterFields = ['type', 'area_type', 'space_type'];

        foreach ($multiFilterFields as $field) {
            if ($request->filled($field)) {
                $values = $request->$field;

                if (is_string($values)) {
                    $values = json_decode($values, true);
                }

                if (is_array($values)) {
                    $query->whereIn($field, $values);
                }
            }
        }
        if ($request->filled('province_id')) {
            $provParam = trim((string) $request->province_id);
            if (is_numeric($provParam)) {
                $query->where('province_id', (int) $provParam);
            } else {
                $matchedProvIds = \App\Models\Location\Province::where('name', 'like', '%' . $provParam . '%')->pluck('id');
                if ($matchedProvIds->isNotEmpty()) {
                    $query->whereIn('province_id', $matchedProvIds);
                } else {
                    $query->whereHas('city', function ($q2) use ($provParam) {
                        $q2->where('name', 'like', '%' . $provParam . '%');
                    });
                }
            }
        }

        if ($request->filled('instant_reserve') && filter_var($request->instant_reserve, FILTER_VALIDATE_BOOLEAN)) {
            $query->where('requires_approval', false);
        }
        if ($request->filled(['ne_lat', 'ne_lng', 'sw_lat', 'sw_lng'])) {
            $query->whereBetween('latitude', [$request->sw_lat, $request->ne_lat])
                ->whereBetween('longitude', [$request->sw_lng, $request->ne_lng]);
        }
        if ($request->filled('text')) {
            $searchText = trim(str_replace(['شهر', 'استان'], '', (string) $request->text));
            $regionMap = [
                'شمال' => ['گیلان', 'مازندران', 'گلستان'],
                'جنوب' => ['هرمزگان', 'بوشهر', 'خوزستان', 'سیستان و بلوچستان'],
                'کویر' => ['یزد', 'کرمان', 'اصفهان', 'سمنان'],
                'غرب' => ['کردستان', 'کرمانشاه', 'لرستان', 'ایلام'],
            ];
            $matchedRegion = null;
            foreach ($regionMap as $rKey => $rProvs) {
                if ($searchText === $rKey || mb_strpos($searchText, $rKey) !== false) {
                    $matchedRegion = $rProvs;
                    break;
                }
            }
            if ($matchedRegion) {
                $query->whereHas('province', function ($q2) use ($matchedRegion) {
                    $q2->whereIn('name', $matchedRegion);
                });
            } elseif ($searchText !== '') {
                $query->where(function ($q) use ($searchText) {
                    $q->where('name', 'like', '%' . $searchText . '%')
                      ->orWhereHas('city', function ($q2) use ($searchText) {
                          $q2->where('name', 'like', '%' . $searchText . '%');
                      })
                      ->orWhereHas('province', function ($q3) use ($searchText) {
                          $q3->where('name', 'like', '%' . $searchText . '%');
                      });
                });
            }
        }


        if ($request->filled('min_capacity')) {
            $query->where('standard_capacity', '>=', $request->min_capacity);
        }
       if ($request->filled(['min_price', 'max_price'])) {
            $query->where(function ($q) use ($request) {
                // برای انواع غیر اکولوژ
                $q->where(function ($sub) use ($request) {
                    $sub->where('type', '!=', 'ecolodge')
                        ->whereHas('pricingCalendars', function ($q1) use ($request) {
                            $q1->whereBetween('weekday_price', [$request->min_price, $request->max_price]);
                        });
                });
        
                // برای اکولوژ
                $q->orWhere(function ($sub) use ($request) {
                    $sub->where('type', 'ecolodge')
                        ->whereHas('rooms.pricingCalendars', function ($q2) use ($request) {
                            $q2->whereBetween('weekday_price', [$request->min_price, $request->max_price]);
                        });
                });
            });
        }

        $query->where('status', 1)->where('status_step', 'published');

        $page = (int) ($request->input('page') ?: LengthAwarePaginator::resolveCurrentPage());
        $perPage = 18;
        $sortBy = $request->input('sort_by');
        $cacheParams = $request->all();
        $cacheParams['page'] = $page;
        ksort($cacheParams);
        $cacheKey = 'accom_search_v2_' . md5(json_encode($cacheParams, JSON_UNESCAPED_UNICODE));

        $response = Cache::remember($cacheKey, 120, function () use ($query, $request, $sortBy, $page, $perPage) {
            if ($sortBy && in_array($sortBy, ['cheapest', 'most_expensive'], true)) {
                $accommodations = $query
                    ->with(['city', 'province', 'rooms.pricingCalendars', 'pricingCalendars'])
                    ->get();

                $sorted = $accommodations->sortBy(function ($acc) use ($sortBy) {
                    $price = null;
                    if ($acc->type === 'ecolodge') {
                        $room = $acc->rooms->first();
                        if ($room && $room->pricingCalendars->count()) {
                            $priceRecord = $room->pricingCalendars->sortBy('specific_date_price')->first();
                            $price = optional($priceRecord)->weekday_price;
                        }
                    } else {
                        $priceRecord = $acc->pricingCalendars->sortBy('specific_date_price')->first();
                        $price = optional($priceRecord)->weekday_price;
                    }
                    return $sortBy === 'most_expensive' ? ($price ?? -1) : ($price ?? PHP_INT_MAX);
                });

                if ($sortBy === 'most_expensive') {
                    $sorted = $sorted->reverse();
                }

                $currentPageItems = $sorted->slice(($page - 1) * $perPage, $perPage)->values();
                $paginator = new LengthAwarePaginator($currentPageItems, $sorted->count(), $perPage, $page);
            } else {
                // Fast SQL pagination: never loads all 500+ accommodations & all pricing calendars into RAM!
                $paginator = $query
                    ->with(['city', 'province', 'images'])
                    ->orderByDesc('id')
                    ->paginate($perPage, ['*'], 'page', $page);
            }

            $paginator->withPath($request->url())->appends($request->query());
            return AccommodationResource::collection($paginator)->response()->getData(true);
        });

        return response()->json($response);
    }
    public function popularAccommodations()
    {
        return response()->json(
            \App\Models\PopularAccommodation::with('city')->get()->map(function ($item) {
                return [
                    'city_id'    => $item->city->id ?? null,
                    'city_name'  => $item->city->name ?? null,
                    'image'      => asset('storage/' . $item->image),
                    'count'      => Accommodation::where('city_id', $item->city_id)->count(),
                ];
            })
        );
    }
    
    /**
     * دریافت داده‌های جستجوی صفحه اصلی
     * شامل استان‌ها، شهرها و اقامتگاه‌ها
     */
    public function homeSearchData()
    {
        // دریافت استان‌هایی که اقامتگاه دارند
        $provinces = \App\Models\Location\Province::has('accommodations')
            ->withCount('accommodations')
            ->get(['id', 'name'])
            ->map(function ($province) {
                return [
                    'id' => $province->id,
                    'label' => 'استان ' . $province->name,
                    'type' => 'province',
                    'count' => $province->accommodations_count,
                    'url' => '/accommodations?province=' . $province->id,
                ];
            });

        // دریافت شهرهایی که اقامتگاه دارند
        $cities = City::has('accommodations')
            ->get(['id', 'name'])
            ->map(function ($city) {
                $cityLabel = 'شهر ' . $city->name;
                return [
                    'city_id' => $city->id,
                    'label' => $cityLabel,
                    'type' => 'city',
                    'url' => '/accommodations?text=' . urlencode($cityLabel),
                ];
            });

        // دریافت اقامتگاه‌ها
        $accommodations = Accommodation::where('status', 1)
            ->where('status_step', 'published')
            ->get(['id', 'name'])
            ->map(function ($item) {
                $name = str_replace('اقامتگاه', '', $item->name);
                return [
                    'accommodation_id' => $item->id,
                    'label' => trim($name),
                    'type' => 'accommodation',
                    'url' => '/accommodations/' . $item->id,
                ];
            });

        // ادغام همه داده‌ها در یک آرایه
        $allData = $provinces->merge($cities)->merge($accommodations)->values();

        return response()->json([
            'data' => $allData,
        ]);
    }
}
