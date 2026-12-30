<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Resources\BannerResource;
use App\Models\Banner;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class BannerController extends Controller
{
    public function index(Request $request)
    {
        $request->validate([
            'type' => 'required|in:accommodation,tour,boomigram,home,registration',
        ]);
        $type = $request->get('type', 'accommodation'); // tour, boomigram, accommodation
        $tripType = $request->get('trip_type'); // domestic, international
        $position = $request->get('position', 'landing');
        $targetId = $request->get('target_id');
        $targetTypeSimple = strtolower($request->get('target_type'));

        $targetTypesMap = [
            'city' => 'App\Models\Location\City',
            'province' => 'App\Models\Location\Province',
        ];

        $targetType = $targetTypesMap[$targetTypeSimple] ?? null;

        $cacheKey = 'banners_' . md5(json_encode([
            $type, $tripType, $position, $targetId, $targetType
        ]));

        $banners = Cache::remember($cacheKey, now()->addMinutes(10), function () use ($type, $tripType, $position, $targetId, $targetType) {
            $query = Banner::query()
                ->with('targets.targetable')
                ->where('is_active', true)
                ->where('type', $type)
                ->where('position', $position)
                ->when($type === 'tour' && $tripType, function ($q) use ($tripType) {
                    $q->where('trip_type', $tripType);
                })
                ->when($targetId && $targetType, function ($q) use ($targetId, $targetType) {
                    $q->whereHas('targets', function ($q) use ($targetId, $targetType) {
                        $q->where('targetable_id', $targetId)
                          ->where('targetable_type', $targetType);
                    });
                });

            $banners = $query->get();

            if ($banners->isEmpty()) {
                $banners = Banner::query()
                    ->with('targets.targetable')
                    ->where('is_active', true)
                    ->where('type', $type)
                    ->where('position', $position)
                    ->when($type === 'tour' && $tripType, function ($q) use ($tripType) {
                        $q->where('trip_type', $tripType);
                    })
                    ->whereDoesntHave('targets')
                    ->get();
            }

            return $banners;
        });

        return BannerResource::collection($banners);
    }
}
