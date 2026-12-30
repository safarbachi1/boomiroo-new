<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Resources\TourReservationResource;
use App\Models\TourReservation;
use App\Models\Tour;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class TourLeaderReservationController extends Controller
{
    /**
     * لیست رزروهای تورهای تور لیدر
     */
    public function index(Request $request)
{
    // بررسی احراز هویت تور لیدر
    $tourLeader = auth()->guard('passengers_api')->user();
    if (!$tourLeader) {
        return response()->json(['error' => 'Unauthorized'], 401);
    }

    // بررسی نوع کاربر
    if ($tourLeader->type !== \App\Models\Passenger::TYPE_TOUR_LEADER) {
        return response()->json(['error' => 'Access denied. Only tour leader users can access this endpoint.'], 403);
    }

    // دریافت تورهای تور لیدر
    $tourIds = Tour::where('tour_leader_id', $tourLeader->id)->pluck('id');
    if ($tourIds->isEmpty()) {
        return response()->json([
            'data' => [],
            'message' => 'No tours found for this tour leader'
        ]);
    }

    // پارامترهای صفحه‌بندی
    $pageAll      = $request->input('page_all', 1);
    $pagePending  = $request->input('page_pending', 1);
    $pageRejected = $request->input('page_rejected', 1);

    $perPageAll      = $request->input('per_page_all', 10);
    $perPagePending  = $request->input('per_page_pending', 10);
    $perPageRejected = $request->input('per_page_rejected', 10);

    // Base query
    $baseQuery = TourReservation::whereIn('tour_id', $tourIds)
        ->with([
            'passenger:id,full_name,mobile,type',
            'tour:id,title',
            'guests:id,tour_reservation_id,full_name,national_code' // 👈 اصلاح‌شده
        ])
        ->orderBy('created_at', 'desc');

    // همه رزروها
    $allPaginated = (clone $baseQuery)
        ->paginate($perPageAll, ['*'], 'page_all', $pageAll);

    // در انتظار تأیید
    $pendingPaginated = (clone $baseQuery)
        ->whereIn('status', ['awaiting_host', 'awaiting_leader'])
        ->paginate($perPagePending, ['*'], 'page_pending', $pagePending);

    // رد شده‌ها
    $rejectedPaginated = (clone $baseQuery)
        ->whereIn('status', ['cancelled', 'rejected'])
        ->paginate($perPageRejected, ['*'], 'page_rejected', $pageRejected);

    // ✳️ تابع فرمت داده
    $transform = function ($reservation) {
        return [
            'id' => $reservation->id,
            'tracking_code' => $reservation->tracking_code,

            'user_details' => $reservation->passenger ? [
                'id' => $reservation->passenger->id,
                'full_name' => $reservation->passenger->full_name,
                'mobile' => $reservation->passenger->mobile,
            ] : null,

            'subject' => $reservation->tour ? [
                'tour_name' => $reservation->tour->title,
                'tour_id' => $reservation->tour->id,
                'start_date' => $reservation->start_date,
                'end_date' => $reservation->end_date,
                'guests_count' => $reservation->guests_count,
            ] : null,

            'user_type' => $reservation->passenger
                ? $this->getUserTypeLabel($reservation->passenger->type)
                : null,

            'registration_date' => $reservation->created_at->format('Y-m-d H:i:s'),
            'registration_date_persian' => verta($reservation->created_at)->format('Y/m/d H:i'),

            'reservation_status' => [
                'status' => $reservation->status,
                'status_label' => TourReservation::STATUSES[$reservation->status] ?? $reservation->status,
            ],

            'financial' => [
                'final_price' => $reservation->final_price,
                'payment_type' => $reservation->payment_type
                    ? TourReservation::PAYMENT_TYPES[$reservation->payment_type]
                    : null,
            ],

            'important_dates' => [
                'approved_at' => $reservation->approved_at?->format('Y-m-d H:i:s'),
                'cancelled_at' => $reservation->cancelled_at?->format('Y-m-d H:i:s'),
                'sent_confirm_date_time' => $reservation->sent_confirm_date_time?->format('Y-m-d H:i:s'),
                'expire_confirm_date_time' => $reservation->expire_confirm_date_time?->format('Y-m-d H:i:s'),
            ],

            'guests' => $reservation->guests ? $reservation->guests->map(function ($guest) {
                return [
                    'full_name' => $guest->full_name,
                    'national_code' => $guest->national_code,
                ];
            }) : collect(),

            'can_approve' => in_array($reservation->status, ['awaiting_host', 'awaiting_leader'], true),
            'can_reject' => in_array($reservation->status, ['awaiting_host', 'awaiting_leader'], true),
            'can_cancel' => in_array($reservation->status, ['awaiting_host', 'awaiting_leader', 'awaiting_payment', 'paid'], true),
        ];
    };

    // ✳️ اعمال transform روی داده‌ها
    $allData = $allPaginated->getCollection()->transform($transform);
    $pendingData = $pendingPaginated->getCollection()->transform($transform);
    $rejectedData = $rejectedPaginated->getCollection()->transform($transform);

    // پاسخ نهایی
    return response()->json([
        'all_reservations' => [
            'data' => $allData,
            'pagination' => [
                'current_page' => $allPaginated->currentPage(),
                'last_page' => $allPaginated->lastPage(),
                'total' => $allPaginated->total(),
            ],
        ],
        'pending_reservations' => [
            'data' => $pendingData,
            'pagination' => [
                'current_page' => $pendingPaginated->currentPage(),
                'last_page' => $pendingPaginated->lastPage(),
                'total' => $pendingPaginated->total(),
            ],
        ],
        'rejected_reservations' => [
            'data' => $rejectedData,
            'pagination' => [
                'current_page' => $rejectedPaginated->currentPage(),
                'last_page' => $rejectedPaginated->lastPage(),
                'total' => $rejectedPaginated->total(),
            ],
        ],
    ]);
}


    /**
     * جزئیات یک رزرو
     */
    public function show($id)
    {
        if (!auth()->guard('passengers_api')->check()) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $tourLeader = auth()->guard('passengers_api')->user();

        if ($tourLeader->type !== \App\Models\Passenger::TYPE_TOUR_LEADER) {
            return response()->json(['error' => 'Access denied'], 403);
        }

        // بررسی اینکه رزرو متعلق به تورهای تور لیدر است
        $tourIds = Tour::where('tour_leader_id', $tourLeader->id)->pluck('id');

        $reservation = TourReservation::whereIn('tour_id', $tourIds)
            ->with([
                'passenger',
                'tour',
                'guests'
            ])
            ->findOrFail($id);

        return response()->json([
            'data' => [
                'id' => $reservation->id,
                'tracking_code' => $reservation->tracking_code,
                'status' => $reservation->status,
                'status_label' => TourReservation::STATUSES[$reservation->status] ?? $reservation->status,

                'passenger' => [
                    'id' => $reservation->passenger->id,
                    'full_name' => $reservation->passenger->full_name,
                    'phone' => $reservation->passenger->mobile,
                    'national_code' => $reservation->passenger->national_code,
                ],

                'tour' => [
                    'id' => $reservation->tour->id,
                    'title' => $reservation->tour->title,
                    'description' => $reservation->tour->description,
                    'destination' => $reservation->tour->destination,
                    'origin' => $reservation->tour->origin,
                    'main_image' => $reservation->tour->main_images ? asset('storage/' . $reservation->tour->main_images) : null,
                    'images' => $reservation->tour->images ? $reservation->tour->images->map(function ($image) {
                        return [
                            'url' => asset('storage/' . $image->image),
                        ];
                    }) : null,
                    'duration_days' => \Carbon\Carbon::parse($reservation->end_date)->diffInDays(\Carbon\Carbon::parse($reservation->start_date), false),
                ],

                'dates' => [
                    'start_date' => $reservation->start_date,
                    'end_date' => $reservation->end_date,
                    'created_at' => $reservation->created_at->format('Y-m-d H:i:s'),
                    'approved_at' => $reservation->approved_at?->format('Y-m-d H:i:s'),
                    'cancelled_at' => $reservation->cancelled_at?->format('Y-m-d H:i:s'),
                ],

                'financial' => [
                    'final_price' => $reservation->final_price,
                    'payment_type' => $reservation->payment_type,
                    'payment_type_label' => $reservation->payment_type ? TourReservation::PAYMENT_TYPES[$reservation->payment_type] : null,
                ],

                'guests' => $reservation->guests,
                'guests_count' => $reservation->guests_count,

                'actions' => [
                    'can_approve' => in_array($reservation->status, ['awaiting_host', 'awaiting_leader'], true),
                    'can_reject' => in_array($reservation->status, ['awaiting_host', 'awaiting_leader'], true),
                    'can_cancel' => in_array($reservation->status, ['awaiting_host', 'awaiting_leader', 'awaiting_payment', 'paid'], true),
                ]
            ]
        ]);
    }

    /**
     * تایید رزرو
     */
    public function approve(Request $request, $id)
    {
        if (!auth()->guard('passengers_api')->check()) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $tourLeader = auth()->guard('passengers_api')->user();

        if ($tourLeader->type !== \App\Models\Passenger::TYPE_TOUR_LEADER) {
            return response()->json(['error' => 'Access denied'], 403);
        }

        // بررسی اینکه رزرو متعلق به تورهای تور لیدر است
        $tourIds = Tour::where('tour_leader_id', $tourLeader->id)->pluck('id');

        $reservation = TourReservation::whereIn('tour_id', $tourIds)
            ->findOrFail($id);

        if (!in_array($reservation->status, ['awaiting_host', 'awaiting_leader'], true)) {
            return response()->json([
                'error' => 'This reservation cannot be approved. Current status: ' . $reservation->status
            ], 400);
        }

        $reservation->update([
            'status' => 'awaiting_payment',
            'approved_at' => now(),
            'sent_payment_date_time' => now(),
            'expire_payment_date_time' => now()->addHours(24), // 24 ساعت برای پرداخت
        ]);

        try {
            \App\Events\ReservationApproved::dispatch($reservation);
        } catch (\Throwable $notificationException) {
            \Illuminate\Support\Facades\Log::error(
                'ReservationApproved notification dispatch failed',
                [
                    'reservation_id' => $reservation->id,
                    'error' => $notificationException->getMessage(),
                ]
            );
        }

        return response()->json([
            'message' => 'Reservation approved successfully',
            'data' => [
                'id' => $reservation->id,
                'status' => $reservation->status,
                'status_label' => TourReservation::STATUSES[$reservation->status],
                'approved_at' => $reservation->approved_at->format('Y-m-d H:i:s')
            ]
        ]);
    }

    /**
     * رد رزرو
     */
    public function reject(Request $request, $id)
    {
        if (!auth()->guard('passengers_api')->check()) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $tourLeader = auth()->guard('passengers_api')->user();

        if ($tourLeader->type !== \App\Models\Passenger::TYPE_TOUR_LEADER) {
            return response()->json(['error' => 'Access denied'], 403);
        }

        $request->validate([
            'reason' => 'nullable|string|max:500'
        ]);

        // بررسی اینکه رزرو متعلق به تورهای تور لیدر است
        $tourIds = Tour::where('tour_leader_id', $tourLeader->id)->pluck('id');

        $reservation = TourReservation::whereIn('tour_id', $tourIds)
            ->findOrFail($id);

        if (!in_array($reservation->status, ['awaiting_host', 'awaiting_leader'], true)) {
            return response()->json([
                'error' => 'This reservation cannot be rejected. Current status: ' . $reservation->status
            ], 400);
        }

        $reservation->update([
            'status' => 'rejected',
            'cancelled_at' => now(),
        ]);

        try {
            \App\Events\ReservationRejected::dispatch(
                $reservation,
                $request->filled('reason')
                    ? (string) $request->input('reason')
                    : null
            );
        } catch (\Throwable $notificationException) {
            \Illuminate\Support\Facades\Log::error(
                'ReservationRejected notification dispatch failed',
                [
                    'reservation_id' => $reservation->id,
                    'error' => $notificationException->getMessage(),
                ]
            );
        }

        return response()->json([
            'message' => 'Reservation rejected successfully',
            'data' => [
                'id' => $reservation->id,
                'status' => $reservation->status,
                'status_label' => TourReservation::STATUSES[$reservation->status],
                'cancelled_at' => $reservation->cancelled_at->format('Y-m-d H:i:s')
            ]
        ]);
    }

    /**
     * لغو رزرو
     */
    public function cancel(Request $request, $id)
    {
        if (!auth()->guard('passengers_api')->check()) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $tourLeader = auth()->guard('passengers_api')->user();

        if ($tourLeader->type !== \App\Models\Passenger::TYPE_TOUR_LEADER) {
            return response()->json(['error' => 'Access denied'], 403);
        }

        $request->validate([
            'reason' => 'nullable|string|max:500'
        ]);

        // بررسی اینکه رزرو متعلق به تورهای تور لیدر است
        $tourIds = Tour::where('tour_leader_id', $tourLeader->id)->pluck('id');

        $reservation = TourReservation::whereIn('tour_id', $tourIds)
            ->findOrFail($id);

        if (!in_array($reservation->status, ['awaiting_host', 'awaiting_leader', 'awaiting_payment', 'paid'], true)) {
            return response()->json([
                'error' => 'This reservation cannot be cancelled. Current status: ' . $reservation->status
            ], 400);
        }

        $reservation->update([
            'status' => 'cancelled',
            'cancelled_at' => now(),
        ]);

        try {
            \App\Events\ReservationCancelled::dispatch(
                $reservation,
                $request->filled('reason')
                    ? (string) $request->input('reason')
                    : null,
                'tour_leader'
            );
        } catch (\Throwable $notificationException) {
            \Illuminate\Support\Facades\Log::error(
                'ReservationCancelled notification dispatch failed',
                [
                    'reservation_id' => $reservation->id,
                    'error' => $notificationException->getMessage(),
                ]
            );
        }

        return response()->json([
            'message' => 'Reservation cancelled successfully',
            'data' => [
                'id' => $reservation->id,
                'status' => $reservation->status,
                'status_label' => TourReservation::STATUSES[$reservation->status],
                'cancelled_at' => $reservation->cancelled_at->format('Y-m-d H:i:s')
            ]
        ]);
    }

    /**
     * آخرین رزروهای 48 ساعت اخیر (یا همه اگر کمتر از 4 تا باشد)
     */
    public function recentReservations(Request $request)
    {
        // بررسی احراز هویت تور لیدر
        if (!auth()->guard('passengers_api')->check()) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $tourLeader = auth()->guard('passengers_api')->user();

        // بررسی نوع کاربر
        if ($tourLeader->type !== \App\Models\Passenger::TYPE_TOUR_LEADER) {
            return response()->json(['error' => 'Access denied. Only tour leader users can access this endpoint.'], 403);
        }

        // دریافت تورهای تور لیدر
        $tourIds = Tour::where('tour_leader_id', $tourLeader->id)->pluck('id');

        if ($tourIds->isEmpty()) {
            return response()->json([
                'data' => [],
                'message' => 'No tours found for this tour leader'
            ]);
        }

        // ابتدا رزروهای 48 ساعت اخیر را بررسی می‌کنیم
        $recentReservations = TourReservation::whereIn('tour_id', $tourIds)
            ->where('created_at', '>=', now()->subHours(48))
            ->with([
                'passenger:id,full_name,mobile,type',
                'tour:id,title,main_images',
                'guests:id,tour_reservation_id,full_name,national_code'
            ])
            ->orderBy('created_at', 'desc')
            ->get();

        // اگر کمتر از 4 رزرو در 48 ساعت اخیر داریم، همه رزروها را برگردان
        if ($recentReservations->count() < 4) {
            $reservations = TourReservation::whereIn('tour_id', $tourIds)
                ->with([
                    'passenger:id,full_name,mobile,type',
                    'tour:id,title,main_images',
                    'guests:id,tour_reservation_id,full_name,national_code'
                ])
                ->orderBy('created_at', 'desc')
                ->limit(10) // حداکثر 10 رزرو
                ->get();
        } else {
            $reservations = $recentReservations;
        }

        // تبدیل داده‌ها به فرمت مورد نیاز
        $transformedReservations = $reservations->map(function ($reservation) {
            return [
                'id' => $reservation->id,
                'tracking_code' => $reservation->tracking_code,

                // مشخصات کاربر
                'user_details' => $reservation->passenger ? [
                    'id' => $reservation->passenger->id,
                    'full_name' => $reservation->passenger->full_name,
                    'mobile' => $reservation->passenger->mobile,
                ] : null,

                // موضوع (تور)
                'subject' => $reservation->tour ? [
                    'tour_name' => $reservation->tour->title,
                    'tour_id' => $reservation->tour->id,
                    'start_date' => $reservation->start_date,
                    'end_date' => $reservation->end_date,
                    'guests_count' => $reservation->guests_count,
                    'main_image' => $reservation->tour->main_images,
                    'images' => $reservation->tour->images ? $reservation->tour->images->map(function ($image) {
                        return [
                            'url' => asset('storage/' . $image->image_path),
                        ];
                    }) : null,
                    'duration_days' => \Carbon\Carbon::parse($reservation->end_date)->diffInDays(\Carbon\Carbon::parse($reservation->start_date), false),

                ] : null,

                // نوع کاربر
                'user_type' => $reservation->passenger ? $this->getUserTypeLabel($reservation->passenger->type) : null,

                // تاریخ ثبت
                'registration_date' => $reservation->created_at->format('Y-m-d H:i:s'),
                'registration_date_persian' => verta($reservation->created_at)->format('Y/m/d H:i'),

                // وضعیت رزرو
                'reservation_status' => [
                    'status' => $reservation->status,
                    'status_label' => TourReservation::STATUSES[$reservation->status] ?? $reservation->status,
                ],

                // اطلاعات مالی
                'financial' => [
                    'final_price' => $reservation->final_price,
                    'payment_type' => $reservation->payment_type ? TourReservation::PAYMENT_TYPES[$reservation->payment_type] : null,
                ],

                // تاریخ‌های مهم
                'important_dates' => [
                    'approved_at' => $reservation->approved_at?->format('Y-m-d H:i:s'),
                    'cancelled_at' => $reservation->cancelled_at?->format('Y-m-d H:i:s'),
                    'sent_confirm_date_time' => $reservation->sent_confirm_date_time?->format('Y-m-d H:i:s'),
                    'expire_confirm_date_time' => $reservation->expire_confirm_date_time?->format('Y-m-d H:i:s'),
                ],

                // مهمان‌ها
                'guests' => $reservation->guests ? $reservation->guests->map(function ($guest) {
                    return [
                        'full_name' => $guest->full_name,
                        'national_code' => $guest->national_code,
                    ];
                }) : collect(),

                // امکان مدیریت
                'can_approve' => in_array($reservation->status, ['awaiting_host', 'awaiting_leader'], true),
                'can_reject' => in_array($reservation->status, ['awaiting_host', 'awaiting_leader'], true),
                'can_cancel' => in_array($reservation->status, ['awaiting_host', 'awaiting_leader', 'awaiting_payment', 'paid'], true),
            ];
        });

        return response()->json([
            'data' => $transformedReservations,
            'meta' => [
                'total_count' => $transformedReservations->count(),
                'is_recent_only' => $recentReservations->count() >= 4,
                'time_range' => $recentReservations->count() >= 4 ? '48 ساعت اخیر' : 'همه رزروها',
                'filter_applied' => $recentReservations->count() >= 4
            ]
        ]);
    }

    /**
     * تبدیل نوع کاربر به برچسب فارسی
     */
    private function getUserTypeLabel($type)
    {
        $types = [
            \App\Models\Passenger::TYPE_TRAVELER => 'مسافر',
            \App\Models\Passenger::TYPE_BOOMBAAN => 'بومبان',
            \App\Models\Passenger::TYPE_TOUR_LEADER => 'تور لیدر',
        ];

        return $types[$type] ?? 'نامشخص';
    }
}
