<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Resources\AccommodationResource;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Models\Accommodation;
use App\Models\AccommodationReservation;
use App\Models\Favorite;
use App\Models\Review;
use Hekmatinasser\Verta\Verta;


class BoombaanController extends Controller
{
    public function myAccommodations()
    {
        $user = auth()->user();

        $accommodations = $user->accommodations()
            ->latest()
            ->get();

        return AccommodationResource::collection($accommodations);
    }
    public function toggleAccommodationStatus($id)
    {
        $user = auth()->guard('passengers_api')->user();

        $accommodation = Accommodation::where('id', $id)
            ->where('boombaan_id', $user->id)
            ->first();

       if (!$user) {
            return response()->json([
                'success' => false,
                'message' => 'احراز هویت انجام نشده است'
            ], 401); // Unauthorized
        }
        
        $accommodation = Accommodation::where('id', $id)->first();
        
        if (!$accommodation) {
            return response()->json([
                'success' => false,
                'message' => 'اقامتگاه یافت نشد'
            ], 404); // Not Found
        }

        // Toggle status between 0 and 1
        $accommodation->status = $accommodation->status == 1 ? 0 : 1;
        $accommodation->save();
        
        if ($accommodation->status == 0) {
            \App\Events\ListingDeactivated::dispatch($accommodation);
        }
        return response()->json([
            'success' => true,
            'message' => $accommodation->status == 1 ? 'اقامتگاه فعال شد' : 'اقامتگاه غیرفعال شد',
            'data' => [
                'id' => $accommodation->id,
                'status' => $accommodation->status
            ]
        ]);
    }
    public function createAccommodation(Request $request)
    {
        $user = auth()->user();

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'address' => 'required|string',
            'city_id' => 'required|exists:cities,id',
            'province_id' => 'required|exists:provinces,id',
            // سایر فیلدها
        ]);

        $validated['boombaan_id'] = $user->id;
        $accommodation = Accommodation::create($validated);

        return response()->json(['message' => 'اقامتگاه ایجاد شد', 'accommodation' => $accommodation]);
    }

    public function reservations($id)
    {
        $user = auth()->user();
        $accommodation = Accommodation::where('boombaan_id', $user->id)->findOrFail($id);
        $reservations = $accommodation->reservations()->with('passenger')->latest()->get();

        return response()->json($reservations);
    }

    public function updateReservationStatus(Request $request, $id, $res_id)
    {
        $reservation = \App\Models\AccommodationReservation::where('accommodation_id', $id)->findOrFail($res_id);

        $request->validate([
            'status' => 'required|in:pending,approved,rejected',
        ]);

        $reservation->update(['status' => $request->status]);

        return response()->json(['message' => 'وضعیت رزرو بروز شد.']);
    }

    public function myReviews()
    {
        $user = auth()->user();

        $accommodationIds = \App\Models\Accommodation::where('boombaan_id', $user->id)
            ->where('status', 1)
            ->pluck('id');

        $reviews = \App\Models\Review::where('reviewable_type', \App\Models\Accommodation::class)
            ->whereIn('reviewable_id', $accommodationIds)
            ->with([
                'passenger:id,full_name',
                'images:id,review_id,path',
                'reviewable:id,name'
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

        if ($review->reviewable_type === \App\Models\Accommodation::class) {
            $canManage = $review->reviewable->boombaan_id === $user->id;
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
     * داشبورد جامع آمار بوومبان (همه بخش‌ها در یک خروجی)
     */
    public function statsDashboard(Request $request)
    {
        $user = auth()->user();
        $accommodationIds = \App\Models\Accommodation::where('boombaan_id', $user->id)->pluck('id');
        $oneYearAgo = now()->subYear();

        // عملکرد کلی (دایره‌ای)
        $totalReservations = \App\Models\AccommodationReservation::whereIn('accommodation_id', $accommodationIds)->count();
        $totalIncome = \App\Models\AccommodationReservation::whereIn('accommodation_id', $accommodationIds)
            ->where('status', 'paid')
            ->sum('final_price');
        $pie = [
            'total_reservations' => $totalReservations,
            'total_income' => $totalIncome,
        ];

        // عملکرد یکسال اخیر
        $query = \App\Models\AccommodationReservation::whereIn('accommodation_id', $accommodationIds)
            ->where('created_at', '>=', $oneYearAgo);
        $yearly = [
            'approved' => (clone $query)->where('status', 'approved')->count(),
            'rejected' => (clone $query)->where('status', 'rejected')->count(),
            'successful' => (clone $query)->where('status', 'paid')->count(),
            'cancelled' => (clone $query)->where('status', 'cancelled')->count(),
        ];

        // آمار ثابت
        $totalGuests = \App\Models\AccommodationReservation::whereIn('accommodation_id', $accommodationIds)->sum('guests_count');
        $totalNights = \App\Models\AccommodationReservation::whereIn('accommodation_id', $accommodationIds)
            ->select(\DB::raw('SUM(DATEDIFF(checkout, checkin)) as nights'))->value('nights');
        $totalFavorites = \App\Models\Favorite::where('favoritable_type', \App\Models\Accommodation::class)
            ->whereIn('favoritable_id', $accommodationIds)
            ->count();
        $statics = [
            'total_guests' => $totalGuests,
            'total_nights' => $totalNights,
            'total_favorites' => $totalFavorites,
        ];

        // نمودار رزرو
        $dailyReservations = \App\Models\AccommodationReservation::whereIn('accommodation_id', $accommodationIds)
            ->where('created_at', '>=', now()->subDays(6)->startOfDay())
            ->select(\DB::raw('DATE(created_at) as date'), \DB::raw('COUNT(*) as count'))
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->map(function($item) {
                $item->date_shamsi = (new Verta($item->date))->format('Y/m/d');
                return $item;
            });
        $monthlyReservations = \App\Models\AccommodationReservation::whereIn('accommodation_id', $accommodationIds)
            ->where('created_at', '>=', now()->subMonths(11)->startOfMonth())
            ->select(\DB::raw('DATE_FORMAT(created_at, "%Y-%m") as month'), \DB::raw('COUNT(*) as count'))
            ->groupBy('month')
            ->orderBy('month')
            ->get()
            ->map(function($item) {
                $item->month_shamsi = (new Verta($item->month . '-01'))->format('Y/m');
                return $item;
            });
        $totalYearReservations = \App\Models\AccommodationReservation::whereIn('accommodation_id', $accommodationIds)
            ->where('created_at', '>=', now()->subMonths(11)->startOfMonth())
            ->count();
        $totalWeekReservations = \App\Models\AccommodationReservation::whereIn('accommodation_id', $accommodationIds)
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
        
        $dailyIncome = \App\Models\AccommodationReservation::whereIn('accommodation_id', $accommodationIds)
            ->where('created_at', '>=', now()->subDays(6)->startOfDay())
            ->where('status', 'paid')
            ->select(\DB::raw('DATE(created_at) as date'), \DB::raw('SUM(final_price) as income'))
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->map(function($item) {
                $item->date_shamsi = (new Verta($item->date))->format('Y/m/d');
                return $item;
            });
        
        $monthlyIncome = \App\Models\AccommodationReservation::whereIn('accommodation_id', $accommodationIds)
            ->where('created_at', '>=', now()->subMonths(11)->startOfMonth())
            ->where('status', 'paid')
            ->select(\DB::raw('DATE_FORMAT(created_at, "%Y-%m") as month'), \DB::raw('SUM(final_price) as income'))
            ->groupBy('month')
            ->orderBy('month')
            ->get()
            ->map(function($item) {
                $item->month_shamsi = (new Verta($item->month . '-01'))->format('Y/m'); // روز اول ماه را می‌گیریم
                return $item;
            });
        $totalYearIncome = \App\Models\AccommodationReservation::whereIn('accommodation_id', $accommodationIds)
            ->where('created_at', '>=', now()->subMonths(11)->startOfMonth())
            ->where('status', 'paid')
            ->sum('final_price');
        $totalWeekIncome = \App\Models\AccommodationReservation::whereIn('accommodation_id', $accommodationIds)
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

        // آمار امتیاز اقامتگاه
        $reviews = \App\Models\Review::where('reviewable_type', \App\Models\Accommodation::class)
            ->whereIn('reviewable_id', $accommodationIds)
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
     * عملکرد کلی بوومبان (تعداد کل رزرو و کل درآمد)
     */
    public function statsPie()
    {
        $user = auth()->user();
        $accommodationIds = \App\Models\Accommodation::where('boombaan_id', $user->id)->pluck('id');

        $totalReservations = \App\Models\AccommodationReservation::whereIn('accommodation_id', $accommodationIds)->count();
        $totalIncome = \App\Models\AccommodationReservation::whereIn('accommodation_id', $accommodationIds)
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
        $user = auth()->user();
        $accommodationIds = \App\Models\Accommodation::where('boombaan_id', $user->id)->pluck('id');
        $oneYearAgo = now()->subYear();

        $query = \App\Models\AccommodationReservation::whereIn('accommodation_id', $accommodationIds)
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
     * آمار ثابت: کل مهمان، کل شب رزرو شده، کل علاقه مندی
     */
    public function statsStatic()
    {
        $user = auth()->user();
        $accommodationIds = \App\Models\Accommodation::where('boombaan_id', $user->id)->pluck('id');
        // کل مهمان‌ها
        $totalGuests = \App\Models\AccommodationReservation::whereIn('accommodation_id', $accommodationIds)->sum('guests_count');
        // کل شب‌های رزرو شده
        $totalNights = \App\Models\AccommodationReservation::whereIn('accommodation_id', $accommodationIds)
            ->select(\DB::raw('SUM(DATEDIFF(checkout, checkin)) as nights'))->value('nights');
        // کل علاقه‌مندی
        $totalFavorites = \App\Models\Favorite::where('favoritable_type', \App\Models\Accommodation::class)
            ->whereIn('favoritable_id', $accommodationIds)
            ->count();
        return response()->json([
            'total_guests' => $totalGuests,
            'total_nights' => $totalNights,
            'total_favorites' => $totalFavorites,
        ]);
    }

    /**
     * نمودار رزرو روزانه و ماهانه
     */
    public function statsReservationsChart(Request $request)
    {
        $user = auth()->user();
        $accommodationIds = \App\Models\Accommodation::where('boombaan_id', $user->id)->pluck('id');
        // هفت روز اخیر
        $daily = \App\Models\AccommodationReservation::whereIn('accommodation_id', $accommodationIds)
            ->where('created_at', '>=', now()->subDays(6)->startOfDay())
            ->select(\DB::raw('DATE(created_at) as date'), \DB::raw('COUNT(*) as count'))
            ->groupBy('date')
            ->orderBy('date')
            ->get();
        // ۱۲ ماه اخیر
        $monthly = \App\Models\AccommodationReservation::whereIn('accommodation_id', $accommodationIds)
            ->where('created_at', '>=', now()->subMonths(11)->startOfMonth())
            ->select(\DB::raw('DATE_FORMAT(created_at, "%Y-%m") as month'), \DB::raw('COUNT(*) as count'))
            ->groupBy('month')
            ->orderBy('month')
            ->get();
        // جمع کل
        $totalYear = \App\Models\AccommodationReservation::whereIn('accommodation_id', $accommodationIds)
            ->where('created_at', '>=', now()->subMonths(11)->startOfMonth())
            ->count();
        $totalWeek = \App\Models\AccommodationReservation::whereIn('accommodation_id', $accommodationIds)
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
        $user = auth()->user();
        $accommodationIds = \App\Models\Accommodation::where('boombaan_id', $user->id)->pluck('id');
        // هفت روز اخیر
        $daily = \App\Models\AccommodationReservation::whereIn('accommodation_id', $accommodationIds)
            ->where('created_at', '>=', now()->subDays(6)->startOfDay())
            ->where('status', 'paid')
            ->select(\DB::raw('DATE(created_at) as date'), \DB::raw('SUM(final_price) as income'))
            ->groupBy('date')
            ->orderBy('date')
            ->get();
        // ۱۲ ماه اخیر
        $monthly = \App\Models\AccommodationReservation::whereIn('accommodation_id', $accommodationIds)
            ->where('created_at', '>=', now()->subMonths(11)->startOfMonth())
            ->where('status', 'paid')
            ->select(\DB::raw('DATE_FORMAT(created_at, "%Y-%m") as month'), \DB::raw('SUM(final_price) as income'))
            ->groupBy('month')
            ->orderBy('month')
            ->get();
        // جمع کل
        $totalYear = \App\Models\AccommodationReservation::whereIn('accommodation_id', $accommodationIds)
            ->where('created_at', '>=', now()->subMonths(11)->startOfMonth())
            ->where('status', 'paid')
            ->sum('final_price');
        $totalWeek = \App\Models\AccommodationReservation::whereIn('accommodation_id', $accommodationIds)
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
     * تب امتیاز اقامتگاه
     */
    public function statsReviews()
    {
        $user = auth()->user();
        $accommodationIds = \App\Models\Accommodation::where('boombaan_id', $user->id)->pluck('id');
        $reviews = \App\Models\Review::where('reviewable_type', \App\Models\Accommodation::class)
            ->whereIn('reviewable_id', $accommodationIds)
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

