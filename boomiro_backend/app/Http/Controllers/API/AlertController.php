<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Alert;
use App\Services\AlertService;
use Illuminate\Http\Request;

class AlertController extends Controller
{
    protected AlertService $alertService;

    public function __construct(AlertService $alertService)
    {
        $this->alertService = $alertService;
    }

    /**
     * دریافت اعلانات کاربر
     */
    public function index(Request $request)
    {
        $passenger = auth()->guard('passengers_api')->user();
        
        $limit = $request->input('limit', 20);
        $offset = $request->input('offset', 0);
        $category = $request->input('category');
        $isRead = $request->input('is_read');
        
        $query = Alert::forPassenger($passenger->id)->notExpired();
        
        if ($category) {
            $query->where('category', $category);
        }
        
        if ($isRead !== null) {
            $query->where('is_read', $isRead);
        }
        
        $alerts = $query->latest()
            ->offset($offset)
            ->limit($limit)
            ->get();
        
        $totalCount = Alert::forPassenger($passenger->id)->notExpired()->count();
        $hasMore = ($offset + $limit) < $totalCount;
        
        return response()->json([
            'success' => true,
            'data' => [
                'alerts' => $alerts,
                'pagination' => [
                    'offset' => $offset,
                    'limit' => $limit,
                    'total' => $totalCount,
                    'has_more' => $hasMore,
                    'next_offset' => $hasMore ? $offset + $limit : null
                ]
            ]
        ]);
    }

    /**
     * دریافت تعداد اعلانات خوانده نشده
     */
    public function unreadCount()
    {
        $passenger = auth()->guard('passengers_api')->user();
        $count = $this->alertService->getUnreadCount($passenger);
        
        return response()->json([
            'success' => true,
            'data' => ['count' => $count]
        ]);
    }

    /**
     * علامت‌گذاری اعلان به عنوان خوانده شده
     */
    public function markAsRead(Alert $alert)
    {
        $passenger = auth()->guard('passengers_api')->user();
        
        // بررسی مالکیت اعلان
        if ($alert->passenger_id !== $passenger->id) {
            return response()->json([
                'success' => false,
                'message' => 'دسترسی غیرمجاز'
            ], 403);
        }
        
        $alert->markAsRead();
        
        return response()->json([
            'success' => true,
            'message' => 'اعلان به عنوان خوانده شده علامت‌گذاری شد'
        ]);
    }

    /**
     * علامت‌گذاری همه اعلانات به عنوان خوانده شده
     */
    public function markAllAsRead()
    {
        $passenger = auth()->guard('passengers_api')->user();
        $count = $this->alertService->markAllAsRead($passenger);
        
        return response()->json([
            'success' => true,
            'message' => "{$count} اعلان به عنوان خوانده شده علامت‌گذاری شد"
        ]);
    }

    /**
     * دریافت اعلانات بیشتر (Load More)
     */
    public function loadMore(Request $request)
    {
        $passenger = auth()->guard('passengers_api')->user();
        
        $limit = $request->input('limit', 20);
        $offset = $request->input('offset', 0);
        $category = $request->input('category');
        $isRead = $request->input('is_read');
        
        $query = Alert::forPassenger($passenger->id)->notExpired();
        
        if ($category) {
            $query->where('category', $category);
        }
        
        if ($isRead !== null) {
            $query->where('is_read', $isRead);
        }
        
        $alerts = $query->latest()
            ->offset($offset)
            ->limit($limit)
            ->get();
        
        $totalCount = Alert::forPassenger($passenger->id)->notExpired()->count();
        $hasMore = ($offset + $limit) < $totalCount;
        
        return response()->json([
            'success' => true,
            'data' => [
                'alerts' => $alerts,
                'has_more' => $hasMore,
                'next_offset' => $hasMore ? $offset + $limit : null
            ]
        ]);
    }

    /**
     * دریافت اعلانات بر اساس دسته‌بندی
     */
    public function getByCategory(Request $request, $category)
    {
        $passenger = auth()->guard('passengers_api')->user();
        $limit = $request->input('limit', 10);
        $offset = $request->input('offset', 0);
        
        $query = Alert::forPassenger($passenger->id)
            ->category(\App\Enums\AlertCategory::from($category))
            ->notExpired();
        
        $alerts = $query->latest()
            ->offset($offset)
            ->limit($limit)
            ->get();
        
        $totalCount = Alert::forPassenger($passenger->id)
            ->category(\App\Enums\AlertCategory::from($category))
            ->notExpired()
            ->count();
        
        $hasMore = ($offset + $limit) < $totalCount;
        
        return response()->json([
            'success' => true,
            'data' => [
                'alerts' => $alerts,
                'has_more' => $hasMore,
                'next_offset' => $hasMore ? $offset + $limit : null
            ]
        ]);
    }
}
