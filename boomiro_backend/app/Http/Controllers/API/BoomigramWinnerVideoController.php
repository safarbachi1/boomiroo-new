<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\BoomigramPrizeLevel;
use App\Models\BoomigramVideo;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BoomigramWinnerVideoController extends Controller
{
    public function index(): JsonResponse
    {
        $videos = BoomigramVideo::where('is_active', true)
            ->where('is_winner', true)
            ->latest()
            ->get([
                'id',
                'title',
                'description',
                'cover_image',
                'video_file',
                'created_at',
                'views',       // حتما اینجا اضافه کن چون لازم داریم
                'view_type',   // اینم اضافه کن
            ]);

        $videos->transform(function ($video) {
            $video->cover_image = asset('storage/' . $video->cover_image);
            $video->video_file = asset('storage/' . $video->video_file);

            // فرمت مبلغ جایزه و ارسال جداگانه
            if ($video->prize_amount) {
                $million = $video->prize_amount / 1000000;
                $video->prize_amount_display = "برنده " . rtrim(rtrim(number_format($million, 2), '0'), '.') . " میلیون تومان";
            } else {
                $video->prize_amount_display = null;
            }

            // مقدار عددی جایزه رو حذف کن یا نگه دار به دلخواه
            unset($video->prize_amount);

            // تعداد بازدید فرمت شده
            $video->formatted_views = $video->formatted_views;

            return $video;
        });



        return response()->json([
            'status' => true,
            'message' => 'لیست ویدیوهای برنده بومیگرام',
            'data' => $videos,
        ]);
    }
    public function levels(Request $request): JsonResponse
    {
        $request->validate([
            'view_type' => 'required|in:post,story',
        ]);
        $viewType = $request->query('view_type');

        $query = BoomigramPrizeLevel::query();

        if ($viewType && in_array($viewType, ['post', 'story'])) {
            $query->where('view_type', $viewType);
        }

        $levels = $query->orderBy('id')->get()->makeHidden(['id', 'created_at', 'updated_at']);
        $levels->transform(function ($item) {
            $million = $item->prize_amount / 1000000;
            $item->prize_amount = rtrim(rtrim(number_format($million, 2), '0'), '.'). " میلیون تومان";
            return $item;
        });
        return response()->json([
            'status' => true,
            'data' => $levels,
        ]);
    }
}
