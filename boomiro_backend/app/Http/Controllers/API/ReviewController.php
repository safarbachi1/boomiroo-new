<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Resources\ReviewResource;
use App\Models\Accommodation;
use App\Models\Review;
use App\Models\Tour;
use Illuminate\Http\Request;
use Illuminate\Pagination\LengthAwarePaginator;

class ReviewController extends Controller
{
    public function store(Request $request)
    {
        $request->validate([
            'type' => 'required|in:accommodations,tours',
            'id' => 'required|integer',
            'message' => 'required|string',
            'accuracy' => 'required|integer|between:1,5',
            'cleanliness' => 'required|integer|between:1,5',
            'communication' => 'required|integer|between:1,5',
            'value' => 'required|integer|between:1,5',
            'overall_rating' => 'required|integer|between:1,5',
            'images.*' => 'nullable',
        ]);


        $modelClass = [
            'accommodations' => Accommodation::class,
            'tours' => Tour::class,
        ][$request->type];

        $item = $modelClass::findOrFail($request->id);

        $passenger = auth('passengers_api')->user();
        $isAnonymous = $request->boolean('is_anonymous', false);

        $review = $item->reviews()->create([
            'passenger_id' => $passenger?->id, // ممکنه null باشه
            'message' => $request->message,
            'accuracy' => $request->accuracy,
            'cleanliness' => $request->cleanliness,
            'communication' => $request->communication,
            'value' => $request->value,
            'overall_rating' => $request->overall_rating,
            'is_anonymous' => $passenger ? $isAnonymous : true,
            'is_approved' => false,
        ]);
        $uploadErrors = [];
        if ($request->hasFile('images')) {
            foreach ($request->file('images') as $index => $image) {
                try {
                    // بررسی اضافی برای اطمینان از معتبر بودن فایل
                    if (!$image->isValid()) {
                        $uploadErrors[] = "تصویر شماره " . ($index + 1) . " معتبر نیست";
                        continue;
                    }

                    // بررسی سایز فایل (حداکثر 5MB)
                    if ($image->getSize() > 5 * 1024 * 1024) {
                        $uploadErrors[] = "تصویر شماره " . ($index + 1) . " بیش از 5 مگابایت است";
                        continue;
                    }

                    $path = \App\Http\Services\FileService::moveToPublic($image, uniqid(), 'ReviewImages', $review->id);

                    $review->images()->create([
                        'review_id' => $review->id,
                        'path' => $path
                    ]);
                } catch (\Exception $e) {
                    $uploadErrors[] = "خطا در آپلود تصویر شماره " . ($index + 1) . ": " . $e->getMessage();
                }
            }
        }
        $message = 'نظر ثبت شد';
        if (!empty($uploadErrors)) {
            $message .= ' اما برخی تصاویر آپلود نشدند: ' . implode(', ', $uploadErrors);
        }
        
        return response()->json([
            'ok' => true, 
            'message' => $message,
            'upload_errors' => $uploadErrors
        ]);
    }
    public function list($type, $id, Request $request)
    {
        if (!in_array($type, ['accommodations', 'tours'])) {
            return response()->json(['ok' => false, 'message' => 'نوع نامعتبر است'], 422);
        }

        $modelClass = [
            'accommodations' => Accommodation::class,
            'tours' => Tour::class,
        ][$type];

        $item = $modelClass::findOrFail($id);

        $reviews = $item->reviews()
            ->with('passenger', 'images')
            ->where('is_approved', true)
            ->latest()
            ->get();

        $page = LengthAwarePaginator::resolveCurrentPage();
        $perPage = 5;
        $currentPageItems = $reviews->slice(($page - 1) * $perPage, $perPage)->values();

        $paginator = new LengthAwarePaginator(
            $currentPageItems,
            $reviews->count(),
            $perPage,
            $page,
            [
                'path' => $request->url(),
                'query' => $request->query(),
            ]
        );

        // ⬇ خروجی کامل مانند اقامتگاه‌ها
        $response = ReviewResource::collection($paginator)->response()->getData(true);

        return response()->json($response);
    }



    public function reply(Request $request, $reviewId)
    {
        $request->validate([
            'admin_reply' => 'required|string'
        ]);

        $review = Review::findOrFail($reviewId);
        $review->admin_reply = $request->admin_reply;
        $review->save();

        return response()->json(['ok' => true, 'message' => 'پاسخ ثبت شد']);
    }
    public function approve($id)
    {
        $review = Review::findOrFail($id);
        $review->is_approved = true;
        $review->approved_at = now(); // ثبت زمان تأیید
        $review->save();

        return response()->json(['ok' => true, 'message' => 'نظر تأیید شد']);
    }
}