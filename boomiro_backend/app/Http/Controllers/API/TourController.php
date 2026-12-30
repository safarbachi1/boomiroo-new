<?php

namespace App\Http\Controllers\API;

use App\Enums\AccommodationEnums;
use App\Models\Tour;
use App\Models\TourCategory;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use App\Http\Resources\TourCardResource;
use App\Models\Accommodation;
use App\Models\Location\City;
use App\Models\PopularTour;
use App\Models\Vehicles;

class TourController extends Controller
{

    public function search(Request $request)
    {
        $query = Tour::query()->with(['categories', 'origin_city', 'images']);

        if ($request->filled('keyword')) {
            $query->where('title', 'like', '%' . $request->keyword . '%');
        }

        if ($request->filled('trip_type')) {
            $query->where('trip_type', $request->trip_type);
        }

        if ($request->filled('category_id')) {
            $query->whereHas('categories', function ($q) use ($request) {
                $q->where('id', $request->category_id);
            });
        }

        if ($request->filled('origin_city_id')) {
            $query->where('origin_city_id', $request->origin_city_id);
        }

        if ($request->filled('destination_city_id')) {
            $cityId = $request->destination_city_id;
        
            $query->where(function ($q) use ($cityId) {
                $q->whereJsonContains('destination_city_id', (string) $cityId)
                  ->orWhereJsonContains('destination_city_id', (int) $cityId);
            });
        }


        // فیلتر بر اساس نوع اقامتگاه
        if ($request->filled('accommodation_type')) {
            $query->where('accommodation_type', $request->accommodation_type);
        }

        // فیلتر بر اساس نوع حمل‌ونقل
        if ($request->filled('transport_type')) {
            $vehicle = Vehicles::where('title_en', $request->transport_type)->first();
            if ($vehicle) {
                $query->where('transport_type', $vehicle->id);
            } else {
                return response()->json(['message' => 'نوع حمل و نقل نامعتبر است'], 422);
            }
        }

        // فیلتر بر اساس قیمت
        if ($request->filled('min_price')) {
            $query->where('base_price', '>=', $request->min_price);
        }
        if ($request->filled('max_price')) {
            $query->where('base_price', '<=', $request->max_price);
        }

        // فیلتر خدمات شامل
        if ($request->filled('included_services')) {
            $query->whereJsonContains('included_services', $request->included_services);
        }

        // فیلتر بر اساس ساعت رفت
        if ($request->filled('departure')) {
            [$start, $end] = $this->getHourRange($request->departure);
            $query->whereTime('departure_at', '>=', $start)
                ->whereTime('departure_at', '<', $end);
        }

        // فیلتر بر اساس ساعت برگشت
        if ($request->filled('return')) {
            [$start, $end] = $this->getHourRange($request->return);
            $query->whereTime('return_at', '>=', $start)
                ->whereTime('return_at', '<', $end);
        }
        if ($request->filled('sort_by')) {
            switch ($request->sort_by) {
                case 'cheapest':
                    $query->orderBy('base_price', 'asc');
                    break;
                case 'most_expensive':
                    $query->orderBy('base_price', 'desc');
                    break;
                case 'soonest':
                    $query->orderBy('departure_at', 'asc');
                    break;
                case 'top_rated':
                    $query->withAvg('reviews as rating_avg', 'rating')
                        ->orderByDesc('rating_avg');
                    break;
                default:
                    $query->latest(); 
            }
        }

        return TourCardResource::collection($query->latest()->paginate(10));
    }


    private function getHourRange($type)
    {
        return match ($type) {
            'morning' => ['06:00:00', '12:00:00'],
            'evening' => ['12:00:00', '18:00:00'],
            'night'   => ['18:00:00', '24:00:00'],
            default   => ['00:00:00', '23:59:59'],
        };
    }


    public function featured()
    {
        $tours = Tour::with(['categories', 'origin_city', 'images'])
            ->where('is_featured', true)
            ->latest()
            ->limit(10)
            ->get();

        return TourCardResource::collection($tours);
    }

    public function byCategory(TourCategory $category)
    {
        $tours = $category->tours()
            ->with(['categories', 'origin_city', 'images'])
            ->latest()
            ->paginate(10);

        return TourCardResource::collection($tours);
    }

    public function categories()
    {
        $categories = TourCategory::select('id', 'name')
            ->orderBy('name')
            ->get();

        return response()->json($categories);
    }

    public function origins(Request $request)
    {
        $tripType = $request->get('trip_type', 'domestic');

        $originIds = Tour::where('trip_type', $tripType)
            ->pluck('origin_city_id')
            ->unique();

        $cities = City::whereIn('id', $originIds)->select('id', 'name')->get();

        return response()->json($cities);
    }

    public function destinations(Request $request)
    {
        $tripType = $request->get('trip_type', 'domestic');
    
        $destinationIds = Tour::where('trip_type', $tripType)
            ->pluck('destination_city_id')
            ->flatten()
            ->unique();
    
        $cities = City::whereIn('id', $destinationIds)
            ->select('id', 'name')
            ->get();
    
        return response()->json($cities);
    }

    public function popularDestinations()
    {
        return response()->json(
            PopularTour::with('city')->get()->map(function ($item) {
                return [
                    'city_id' => $item->city->id,
                    'city_name' => $item->city->name,
                    'image'     => asset('storage/' . $item->image),
                    'min_price' => $item->minTourPrice(),
                ];
            })
        );
    }
    public function fields(Request $request)
    {
        $query = Tour::query();

        if ($request->filled('trip_type')) {
            $query->where('trip_type', $request->trip_type);
        }

        $minPrice = $query->min('base_price');
        $maxPrice = $query->max('base_price');
        $typeCounts = Accommodation::selectRaw('type, COUNT(*) as count')
            ->groupBy('type')
            ->pluck('count', 'type');
        $accommodationTypes = collect(AccommodationEnums::TYPE)->map(function ($label, $key) use ($typeCounts) {
            return [
                'key' => $key,
                'label' => $label,
                'count' => $typeCounts[$key] ?? 0,
            ];
        })->values();
        $vehicles = Vehicles::get();

        $transportTypes = $vehicles->map(function ($vehicle) {
            return [
                'key' => $vehicle->title_en,
                'label' => $vehicle->title,
            ];
        })->values();

        $includedServices = $query->pluck('included_services')->flatten()->unique()->values();

        return response()->json([
            'min_price' => $minPrice,
            'max_price' => $maxPrice,
            'included_services' => $includedServices,
            'transport_types'     => $transportTypes,
            'accommodation_types' => $accommodationTypes,
        ]);
    }
    public function show($id)
    {
        $tour = Tour::with([
            'images',
            'class',
            'itineraries',
            'locations',
            'categories',
            'reviews',
            'origin_city',
            'destination_city',
            'tourLeader',
        ])->findOrFail($id);

        return new \App\Http\Resources\TourResource($tour);
    }
}
