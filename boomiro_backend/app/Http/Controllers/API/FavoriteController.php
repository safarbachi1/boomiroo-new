<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Resources\AccommodationResource;
use App\Http\Resources\TourCardResource;
use App\Models\Accommodation;
use App\Models\Favorite;
use App\Models\Tour;
use Illuminate\Http\Request;
use Illuminate\Pagination\LengthAwarePaginator;

class FavoriteController extends Controller
{
    public function add(Request $request)
    {
        $request->validate([
            'type' => 'required|in:accommodations,tours',
            'id' => 'required|integer'
        ]);

        $passenger = auth()->guard('passengers_api')->user();

        $modelClass = [
            'accommodations' => Accommodation::class,
            'tours' => Tour::class,
        ][$request->type];

        $item = $modelClass::findOrFail($request->id);

        $exists = Favorite::where([
            'passenger_id' => $passenger->id,
            'favoritable_type' => $modelClass,
            'favoritable_id' => $item->id
        ])->exists();
        if (!$exists) {
            Favorite::create([
                'passenger_id' => $passenger->id,
                'favoritable_type' => get_class($item),
                'favoritable_id' => $item->id,
            ]);
        }

        return response()->json(['ok' => true, 'message' => 'به علاقه‌مندی‌ها اضافه شد']);
    }

    public function remove(Request $request)
    {
        $request->validate([
            'type' => 'required|in:accommodations,tours',
            'id' => 'required|integer'
        ]);

        $passenger = auth()->guard('passengers_api')->user();

        Favorite::where([
            'passenger_id' => $passenger->id,
            'favoritable_type' => [
                'accommodations' => Accommodation::class,
                'tours' => Tour::class,
            ][$request->type],
            'favoritable_id' => $request->id
        ])->delete();

        return response()->json(['ok' => true, 'message' => 'از علاقه‌مندی‌ها حذف شد']);
    }

    public function list(Request $request)
    {
        $request->validate([
            'type' => 'required|in:accommodations,tours',
            'trip_type' => 'nullable|in:domestic,international', // فیلتر جدید
        ]);
    
        $perPage = $request->input('per_page', 5);
        $passenger = auth()->guard('passengers_api')->user();
    
        $modelClass = [
            'accommodations' => Accommodation::class,
            'tours' => Tour::class,
        ][$request->type];
    
        $resourceClass = [
            'accommodations' => AccommodationResource::class,
            'tours' => TourCardResource::class,
        ][$request->type];
    
        $favorites = $passenger->favorites()
            ->where('favoritable_type', $modelClass)
            ->with('favoritable')
            ->get()
            ->pluck('favoritable')
            ->filter();
    
        // فیلتر بر اساس trip_type فقط برای تور
        if ($request->type === 'tours' && $request->filled('trip_type')) {
            $favorites = $favorites->filter(function ($tour) use ($request) {
                return $tour->trip_type === $request->trip_type;
            })->values();
        }
    
        $page = LengthAwarePaginator::resolveCurrentPage();
        $currentPageItems = $favorites->slice(($page - 1) * $perPage, $perPage)->values();
    
        $paginator = new LengthAwarePaginator(
            $currentPageItems,
            $favorites->count(),
            $perPage,
            $page,
            ['path' => $request->url(), 'query' => $request->query()]
        );
    
        $formatted = $resourceClass::collection($paginator)->response()->getData(true);
    
        return response()->json($formatted);
    }
}
