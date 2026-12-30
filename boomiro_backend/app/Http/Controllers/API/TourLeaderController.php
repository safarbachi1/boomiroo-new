<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Resources\TourCardResource;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Models\Tour;
use App\Models\TourReservation;
use App\Models\Favorite;
use App\Models\Review;
use Hekmatinasser\Verta\Verta;

class TourLeaderController extends Controller
{
    public function myTours()
    {
        $user = auth()->guard('passengers_api')->user();

        $tours = Tour::where('tour_leader_id', $user->id)
            ->latest()
            ->get();

        return TourCardResource::collection($tours);
    }



    public function reservations($id)
    {
        $user = auth()->guard('passengers_api')->user();
        $tour = Tour::where('tour_leader_id', $user->id)->findOrFail($id);
        $reservations = $tour->reservations()->with('passenger')->latest()->get();

        return response()->json($reservations);
    }

    public function updateReservationStatus(Request $request, $id, $res_id)
    {
        $reservation = \App\Models\TourReservation::where('tour_id', $id)->findOrFail($res_id);

        $request->validate([
            'status' => 'required|in:pending,approved,rejected',
        ]);

        $reservation->update(['status' => $request->status]);

        return response()->json(['message' => 'وضعیت رزرو بروز شد.']);
    }

    public function myReviews()
    {
        $user = auth()->guard('passengers_api')->user();

        $tourIds = \App\Models\Tour::where('tour_leader_id', $user->id)
            ->where('status', 1)
            ->pluck('id');

        $reviews = \App\Models\Review::where('reviewable_type', \App\Models\Tour::class)
            ->whereIn('reviewable_id', $tourIds)
            ->with([
                'passenger:id,full_name',
                'images:id,review_id,path',
                'reviewable:id,title'
            ])
            ->latest()
            ->get();

        return response()->json($reviews);
    }

    public function updateReviewStatus(Request $request, $id)
    {
        $user = auth()->guard('passengers_api')->user();
        $review = \App\Models\Review::findOrFail($id);

        $canManage = false;

        if ($review->reviewable_type === \App\Models\Tour::class) {
            $canManage = $review->reviewable->tour_leader_id === $user->id;
        }

        if (!$canManage) {
            return response()->json(['message' => 'شما دسترسی لازم را ندارید.'], 403);
        }
        
        $validated = $request->validate([
            'status' => 'required|in:approved,rejected,pending',
            'admin_reply' => 'nullable|string|max:1000',
        ]);

        // به‌روزرسانی پاسخ ادمین در صورت وجود
        if (isset($validated['admin_reply'])) {
            $review->admin_reply = $validated['admin_reply'];
            $review->save();
        }

        // استفاده از متدهای جدید برای تغییر وضعیت
        switch ($validated['status']) {
            case 'approved':
                $review->approve();
                break;
            case 'rejected':
                $review->reject();
                break;
            case 'pending':
                $review->setPending();
                break;
        }

        return response()->json([
            'message' => 'وضعیت نظر بروز شد.',
            'review' => new \App\Http\Resources\ReviewResource($review->fresh())
        ]);
    }

    /**
     * داشبورد جامع آمار تور لیدر (همه بخش‌ها در یک خروجی)
     */
    public function statsDashboard(Request $request)
    {
        $user = auth()->guard('passengers_api')->user();
        $tourIds = \App\Models\Tour::where('tour_leader_id', $user->id)->pluck('id');
        $oneYearAgo = now()->subYear();

        // عملکرد کلی (دایره‌ای)
        $totalReservations = \App\Models\TourReservation::whereIn('tour_id', $tourIds)->count();
        $totalIncome = \App\Models\TourReservation::whereIn('tour_id', $tourIds)
            ->where('status', 'paid')
            ->sum('final_price');
        $pie = [
            'total_reservations' => $totalReservations,
            'total_income' => $totalIncome,
        ];

        // عملکرد یکسال اخیر
        $query = \App\Models\TourReservation::whereIn('tour_id', $tourIds)
            ->where('created_at', '>=', $oneYearAgo);
        $yearly = [
            'approved' => (clone $query)->where('status', 'approved')->count(),
            'rejected' => (clone $query)->where('status', 'rejected')->count(),
            'successful' => (clone $query)->where('status', 'paid')->count(),
            'cancelled' => (clone $query)->where('status', 'cancelled')->count(),
        ];

        // آمار ثابت
        $totalParticipants = \App\Models\TourReservation::whereIn('tour_id', $tourIds)->sum('guests_count');
        $totalFavorites = \App\Models\Favorite::where('favoritable_type', \App\Models\Tour::class)
            ->whereIn('favoritable_id', $tourIds)
            ->count();
        $statics = [
            'total_participants' => $totalParticipants,
            'total_favorites' => $totalFavorites,
        ];

        // نمودار رزرو
        $dailyReservations = \App\Models\TourReservation::whereIn('tour_id', $tourIds)
            ->where('created_at', '>=', now()->subDays(6)->startOfDay())
            ->select(\DB::raw('DATE(created_at) as date'), \DB::raw('COUNT(*) as count'))
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->map(function ($item) {
                $item->date_shamsi = (new Verta($item->date))->format('Y/m/d');
                return $item;
            });
        $monthlyReservations = \App\Models\TourReservation::whereIn('tour_id', $tourIds)
            ->where('created_at', '>=', now()->subMonths(11)->startOfMonth())
            ->select(\DB::raw('DATE_FORMAT(created_at, "%Y-%m") as month'), \DB::raw('COUNT(*) as count'))
            ->groupBy('month')
            ->orderBy('month')
            ->get()
            ->map(function ($item) {
                $item->month_shamsi = (new Verta($item->month . '-01'))->format('Y/m');
                return $item;
            });
        $totalYearReservations = \App\Models\TourReservation::whereIn('tour_id', $tourIds)
            ->where('created_at', '>=', now()->subMonths(11)->startOfMonth())
            ->count();
        $totalWeekReservations = \App\Models\TourReservation::whereIn('tour_id', $tourIds)
            ->where('created_at', '>=', now()->subDays(6)->startOfDay())
            ->count();
        $reservationsChart = [
            'daily' => $dailyReservations,
            'monthly' => $monthlyReservations,
            'total_year' => $totalYearReservations,
            'total_week' => $totalWeekReservations,
            'total_reservations' => $totalReservations,
        ];

        // نمودار درآمد
        $dailyIncome = \App\Models\TourReservation::whereIn('tour_id', $tourIds)
            ->where('created_at', '>=', now()->subDays(6)->startOfDay())
            ->where('status', 'paid')
            ->select(\DB::raw('DATE(created_at) as date'), \DB::raw('SUM(final_price) as income'))
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->map(function ($item) {
                $item->date_shamsi = (new Verta($item->date))->format('Y/m/d');
                return $item;
            });

        $monthlyIncome = \App\Models\TourReservation::whereIn('tour_id', $tourIds)
            ->where('created_at', '>=', now()->subMonths(11)->startOfMonth())
            ->where('status', 'paid')
            ->select(\DB::raw('DATE_FORMAT(created_at, "%Y-%m") as month'), \DB::raw('SUM(final_price) as income'))
            ->groupBy('month')
            ->orderBy('month')
            ->get()
            ->map(function ($item) {
                $item->month_shamsi = (new Verta($item->month . '-01'))->format('Y/m');
                return $item;
            });

        $totalYearIncome = \App\Models\TourReservation::whereIn('tour_id', $tourIds)
            ->where('created_at', '>=', now()->subMonths(11)->startOfMonth())
            ->where('status', 'paid')
            ->sum('final_price');
        $totalWeekIncome = \App\Models\TourReservation::whereIn('tour_id', $tourIds)
            ->where('created_at', '>=', now()->subDays(6)->startOfDay())
            ->where('status', 'paid')
            ->sum('final_price');
        $incomeChart = [
            'daily' => $dailyIncome,
            'monthly' => $monthlyIncome,
            'total_year' => $totalYearIncome,
            'total_week' => $totalWeekIncome,
            'total_income' => $totalIncome,
        ];

        // آمار امتیاز تور
        $reviews = \App\Models\Review::where('reviewable_type', \App\Models\Tour::class)
            ->whereIn('reviewable_id', $tourIds)
            ->where('is_approved', 1)
            ->get();
        $totalReviews = $reviews->count();
        $average = $totalReviews > 0 ? round($reviews->avg('overall_rating'), 2) : null;
        $criteria = [
            'accuracy' => $totalReviews > 0 ? round($reviews->avg('accuracy'), 2) : null,
            'cleanliness' => $totalReviews > 0 ? round($reviews->avg('cleanliness'), 2) : null,
            'communication' => $totalReviews > 0 ? round($reviews->avg('communication'), 2) : null,
            'value' => $totalReviews > 0 ? round($reviews->avg('value'), 2) : null,
        ];
        $reviewsStats = [
            'total_reviews' => $totalReviews,
            'average_rating' => $average,
            'criteria' => $criteria,
        ];

        return response()->json([
            'pie' => $pie,
            'yearly' => $yearly,
            'statics' => $statics,
            'reservations_chart' => $reservationsChart,
            'income_chart' => $incomeChart,
            'reviews' => $reviewsStats,
        ]);
    }

    /**
     * عملکرد کلی تور لیدر (تعداد کل رزرو و کل درآمد)
     */
    public function statsPie()
    {
        $user = auth()->guard('passengers_api')->user();
        $tourIds = \App\Models\Tour::where('tour_leader_id', $user->id)->pluck('id');

        $totalReservations = \App\Models\TourReservation::whereIn('tour_id', $tourIds)->count();
        $totalIncome = \App\Models\TourReservation::whereIn('tour_id', $tourIds)
            ->where('status', 'paid')
            ->sum('final_price');

        return response()->json([
            'total_reservations' => $totalReservations,
            'total_income' => $totalIncome,
        ]);
    }

    /**
     * عملکرد یکسال اخیر با جزئیات وضعیت رزروها
     */
    public function statsYearlyDetails()
    {
        $user = auth()->guard('passengers_api')->user();
        $tourIds = \App\Models\Tour::where('tour_leader_id', $user->id)->pluck('id');
        $oneYearAgo = now()->subYear();

        $query = \App\Models\TourReservation::whereIn('tour_id', $tourIds)
            ->where('created_at', '>=', $oneYearAgo);

        $approved = (clone $query)->where('status', 'approved')->count();
        $rejected = (clone $query)->where('status', 'rejected')->count();
        $successful = (clone $query)->where('status', 'paid')->count();
        $cancelled = (clone $query)->where('status', 'cancelled')->count();

        return response()->json([
            'approved' => $approved,
            'rejected' => $rejected,
            'successful' => $successful,
            'cancelled' => $cancelled,
        ]);
    }

    /**
     * آمار ثابت: کل شرکت‌کننده، کل علاقه مندی
     */
    public function statsStatic()
    {
        $user = auth()->guard('passengers_api')->user();
        $tourIds = \App\Models\Tour::where('tour_leader_id', $user->id)->pluck('id');
        
        $totalParticipants = \App\Models\TourReservation::whereIn('tour_id', $tourIds)->sum('guests_count');
        $totalFavorites = \App\Models\Favorite::where('favoritable_type', \App\Models\Tour::class)
            ->whereIn('favoritable_id', $tourIds)
            ->count();
        return response()->json([
            'total_participants' => $totalParticipants,
            'total_favorites' => $totalFavorites,
        ]);
    }

    /**
     * نمودار رزرو روزانه و ماهانه
     */
    public function statsReservationsChart(Request $request)
    {
        $user = auth()->guard('passengers_api')->user();
        $tourIds = \App\Models\Tour::where('tour_leader_id', $user->id)->pluck('id');
        
        $daily = \App\Models\TourReservation::whereIn('tour_id', $tourIds)
            ->where('created_at', '>=', now()->subDays(6)->startOfDay())
            ->select(\DB::raw('DATE(created_at) as date'), \DB::raw('COUNT(*) as count'))
            ->groupBy('date')
            ->orderBy('date')
            ->get();
        
        $monthly = \App\Models\TourReservation::whereIn('tour_id', $tourIds)
            ->where('created_at', '>=', now()->subMonths(11)->startOfMonth())
            ->select(\DB::raw('DATE_FORMAT(created_at, "%Y-%m") as month'), \DB::raw('COUNT(*) as count'))
            ->groupBy('month')
            ->orderBy('month')
            ->get();
        
        $totalYear = \App\Models\TourReservation::whereIn('tour_id', $tourIds)
            ->where('created_at', '>=', now()->subMonths(11)->startOfMonth())
            ->count();
        $totalWeek = \App\Models\TourReservation::whereIn('tour_id', $tourIds)
            ->where('created_at', '>=', now()->subDays(6)->startOfDay())
            ->count();
        return response()->json([
            'daily' => $daily,
            'monthly' => $monthly,
            'total_year' => $totalYear,
            'total_week' => $totalWeek,
        ]);
    }

    /**
     * نمودار درآمد روزانه و ماهانه
     */
    public function statsIncomeChart(Request $request)
    {
        $user = auth()->guard('passengers_api')->user();
        $tourIds = \App\Models\Tour::where('tour_leader_id', $user->id)->pluck('id');
        
        $daily = \App\Models\TourReservation::whereIn('tour_id', $tourIds)
            ->where('created_at', '>=', now()->subDays(6)->startOfDay())
            ->where('status', 'paid')
            ->select(\DB::raw('DATE(created_at) as date'), \DB::raw('SUM(final_price) as income'))
            ->groupBy('date')
            ->orderBy('date')
            ->get();
        
        $monthly = \App\Models\TourReservation::whereIn('tour_id', $tourIds)
            ->where('created_at', '>=', now()->subMonths(11)->startOfMonth())
            ->where('status', 'paid')
            ->select(\DB::raw('DATE_FORMAT(created_at, "%Y-%m") as month'), \DB::raw('SUM(final_price) as income'))
            ->groupBy('month')
            ->orderBy('month')
            ->get();
        
        $totalYear = \App\Models\TourReservation::whereIn('tour_id', $tourIds)
            ->where('created_at', '>=', now()->subMonths(11)->startOfMonth())
            ->where('status', 'paid')
            ->sum('final_price');
        $totalWeek = \App\Models\TourReservation::whereIn('tour_id', $tourIds)
            ->where('created_at', '>=', now()->subDays(6)->startOfDay())
            ->where('status', 'paid')
            ->sum('final_price');
        return response()->json([
            'daily' => $daily,
            'monthly' => $monthly,
            'total_year' => $totalYear,
            'total_week' => $totalWeek,
        ]);
    }

    /**
     * تب امتیاز تور
     */
    public function statsReviews()
    {
        $user = auth()->guard('passengers_api')->user();
        $tourIds = \App\Models\Tour::where('tour_leader_id', $user->id)->pluck('id');
        $reviews = \App\Models\Review::where('reviewable_type', \App\Models\Tour::class)
            ->whereIn('reviewable_id', $tourIds)
            ->where('is_approved', 1)
            ->get();
        $totalReviews = $reviews->count();
        $average = $totalReviews > 0 ? round($reviews->avg('overall_rating'), 2) : null;
        $criteria = [
            'accuracy' => $totalReviews > 0 ? round($reviews->avg('accuracy'), 2) : null,
            'cleanliness' => $totalReviews > 0 ? round($reviews->avg('cleanliness'), 2) : null,
            'communication' => $totalReviews > 0 ? round($reviews->avg('communication'), 2) : null,
            'value' => $totalReviews > 0 ? round($reviews->avg('value'), 2) : null,
        ];
        return response()->json([
            'total_reviews' => $totalReviews,
            'average_rating' => $average,
            'criteria' => $criteria,
        ]);
    }
}
