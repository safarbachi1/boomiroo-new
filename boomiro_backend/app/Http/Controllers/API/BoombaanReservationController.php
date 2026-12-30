<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Resources\ReservationResource;
use App\Models\AccommodationReservation;
use App\Models\Accommodation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Kavenegar\Laravel\Facade as Kavenegar;

class BoombaanReservationController extends Controller
{
    /**
     * لیست رزروهای اقامتگاه‌های بومبان
     */
    public function index(Request $request)
    {
        // بررسی احراز هویت بومبان
        $boombaan = auth()->guard('passengers_api')->user();
        if (!$boombaan) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }
    
        // بررسی نوع کاربر
        if ($boombaan->type !== \App\Models\Passenger::TYPE_BOOMBAAN) {
            return response()->json(['error' => 'Access denied. Only boombaan users can access this endpoint.'], 403);
        }
    
        // دریافت اقامتگاه‌های بومبان
        $accommodationIds = Accommodation::where('boombaan_id', $boombaan->id)->pluck('id');
        if ($accommodationIds->isEmpty()) {
            return response()->json([
                'data' => [],
                'message' => 'No accommodations found for this boombaan'
            ]);
        }
    
        // تنظیم پارامترهای صفحه‌بندی
        $pageAll      = $request->input('page_all', 1);
        $pagePending  = $request->input('page_pending', 1);
        $pageRejected = $request->input('page_rejected', 1);
    
        $perPageAll      = $request->input('per_page_all', 10);
        $perPagePending  = $request->input('per_page_pending', 10);
        $perPageRejected = $request->input('per_page_rejected', 10);
    
        // Base query
        $baseQuery = AccommodationReservation::whereIn('accommodation_id', $accommodationIds)
            ->with([
                'passenger:id,full_name,mobile,type',
                'accommodation:id,name',
                'guests:id,reservation_id,full_name,national_code'
            ])
            ->orderBy('created_at', 'desc');
    
        // همه رزروها
        $allPaginated = (clone $baseQuery)
            ->paginate($perPageAll, ['*'], 'page_all', $pageAll);
    
        // در انتظار تأیید
        $pendingPaginated = (clone $baseQuery)
            ->where('status', 'awaiting_host')
            ->paginate($perPagePending, ['*'], 'page_pending', $pagePending);
    
        // رد شده‌ها
        $rejectedPaginated = (clone $baseQuery)
            ->whereIn('status', ['cancelled', 'rejected'])
            ->paginate($perPageRejected, ['*'], 'page_rejected', $pageRejected);
    
        // تابع کمکی برای فرمت داده‌ها
        $transform = function ($reservation) {
            return [
                'id' => $reservation->id,
                'tracking_code' => $reservation->tracking_code,
                'user_details' => $reservation->passenger ? [
                    'id' => $reservation->passenger->id,
                    'full_name' => $reservation->passenger->full_name,
                    'mobile' => $reservation->passenger->mobile,
                ] : null,
                'subject' => $reservation->accommodation ? [
                    'accommodation_name' => $reservation->accommodation->name,
                    'accommodation_id' => $reservation->accommodation->id,
                    'checkin' => $reservation->checkin,
                    'checkout' => $reservation->checkout,
                    'guests_count' => $reservation->guests_count,
                ] : null,
                'user_type' => $reservation->passenger ? $this->getUserTypeLabel($reservation->passenger->type) : null,
                'registration_date' => $reservation->created_at->format('Y-m-d H:i:s'),
                'registration_date_persian' => verta($reservation->created_at)->format('Y/m/d H:i'),
                'reservation_status' => [
                    'status' => $reservation->status,
                    'status_label' => AccommodationReservation::STATUSES[$reservation->status] ?? $reservation->status,
                ],
                'financial' => [
                    'final_price' => $reservation->final_price,
                    'payment_type' => $reservation->payment_type ? AccommodationReservation::PAYMENT_TYPES[$reservation->payment_type] : null,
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
                'can_approve' => in_array($reservation->status, ['awaiting_host']),
                'can_reject' => in_array($reservation->status, ['awaiting_host']),
                'can_cancel' => in_array($reservation->status, ['awaiting_host', 'awaiting_payment', 'paid']),
            ];
        };
    
        $allPaginated = (clone $baseQuery)->paginate($perPageAll, ['*'], 'page_all', $pageAll);
        $pendingPaginated = (clone $baseQuery)->where('status', 'awaiting_host')->paginate($perPagePending, ['*'], 'page_pending', $pagePending);
        $rejectedPaginated = (clone $baseQuery)->whereIn('status', ['cancelled', 'rejected'])->paginate($perPageRejected, ['*'], 'page_rejected', $pageRejected);
    
        // Use Resource class for transformation
        $allData = ReservationResource::collection($allPaginated)->response()->getData(true);
        $pendingData = ReservationResource::collection($pendingPaginated)->response()->getData(true);
        $rejectedData = ReservationResource::collection($rejectedPaginated)->response()->getData(true);
    
        return response()->json([
            'all_reservations' => $allData,
            'pending_reservations' => $pendingData,
            'rejected_reservations' => $rejectedData,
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

        $boombaan = auth()->guard('passengers_api')->user();
        
        if ($boombaan->type !== \App\Models\Passenger::TYPE_BOOMBAAN) {
            return response()->json(['error' => 'Access denied'], 403);
        }

        // بررسی اینکه رزرو متعلق به اقامتگاه‌های بومبان است
        $accommodationIds = Accommodation::where('boombaan_id', $boombaan->id)->pluck('id');
        
        $reservation = AccommodationReservation::whereIn('accommodation_id', $accommodationIds)
            ->with([
                'passenger',
                'accommodation',
                'guests',
                'room'
            ])
            ->findOrFail($id);

        return response()->json([
            'data' => [
                'id' => $reservation->id,
                'tracking_code' => $reservation->tracking_code,
                'status' => $reservation->status,
                'status_label' => AccommodationReservation::STATUSES[$reservation->status] ?? $reservation->status,
                
                'passenger' => [
                    'id' => $reservation->passenger->id,
                    'full_name' => $reservation->passenger->full_name,
                    'phone' => $reservation->passenger->phone,
                    'email' => $reservation->passenger->email,
                    'national_code' => $reservation->passenger->national_code,
                ],
                
                'accommodation' => [
                    'id' => $reservation->accommodation->id,
                    'name' => $reservation->accommodation->name,
                    'address' => $reservation->accommodation->address,
                ],
                
                'room' => $reservation->room ? [
                    'id' => $reservation->room->id,
                    'name' => $reservation->room->name,
                ] : null,
                
                'dates' => [
                    'checkin' => $reservation->checkin,
                    'checkout' => $reservation->checkout,
                    'created_at' => $reservation->created_at->format('Y-m-d H:i:s'),
                    'approved_at' => $reservation->approved_at?->format('Y-m-d H:i:s'),
                    'cancelled_at' => $reservation->cancelled_at?->format('Y-m-d H:i:s'),
                ],
                
                'financial' => [
                    'final_price' => $reservation->final_price,
                    'payment_type' => $reservation->payment_type,
                    'payment_type_label' => $reservation->payment_type ? AccommodationReservation::PAYMENT_TYPES[$reservation->payment_type] : null,
                ],
                
                'guests' => $reservation->guests,
                'guests_count' => $reservation->guests_count,
                'is_instant' => $reservation->is_instant,
                
                'actions' => [
                    'can_approve' => in_array($reservation->status, ['awaiting_host']),
                    'can_reject' => in_array($reservation->status, ['awaiting_host']),
                    'can_cancel' => in_array($reservation->status, ['awaiting_host', 'awaiting_payment', 'paid']),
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

        $boombaan = auth()->guard('passengers_api')->user();

        if ($boombaan->type !== \App\Models\Passenger::TYPE_BOOMBAAN) {
            return response()->json(['error' => 'Access denied'], 403);
        }

        // بررسی اینکه رزرو متعلق به اقامتگاه‌های بومبان است
        $accommodationIds = Accommodation::where('boombaan_id', $boombaan->id)->pluck('id');

        $reservation = AccommodationReservation::whereIn('accommodation_id', $accommodationIds)
            ->findOrFail($id);

        if ($reservation->status !== 'awaiting_host') {
            return response()->json([
                'error' => 'This reservation cannot be approved. Current status: ' . $reservation->status
            ], 400);
        }
        $now = now();
        $paymentExpire = $now->copy()->addHours(1); // یا هر بازه‌ای که شما برای پرداخت در نظر دارید
    
        $reservation->update([
            'status' => 'awaiting_payment',
            'confirm_date_time' => $now,
            'sent_payment_date_time' => $now,
            'expire_payment_date_time' => $paymentExpire,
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
                'status_label' => AccommodationReservation::STATUSES[$reservation->status],
                'approved_at' => $reservation->approved_at?->format('Y-m-d H:i:s')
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

        $boombaan = auth()->guard('passengers_api')->user();
        
        if ($boombaan->type !== \App\Models\Passenger::TYPE_BOOMBAAN) {
            return response()->json(['error' => 'Access denied'], 403);
        }

        $request->validate([
            'reason' => 'nullable|string|max:500'
        ]);

        // بررسی اینکه رزرو متعلق به اقامتگاه‌های بومبان است
        $accommodationIds = Accommodation::where('boombaan_id', $boombaan->id)->pluck('id');
        
        $reservation = AccommodationReservation::whereIn('accommodation_id', $accommodationIds)
            ->findOrFail($id);

        if ($reservation->status !== 'awaiting_host') {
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
                'status_label' => AccommodationReservation::STATUSES[$reservation->status],
                'cancelled_at' => $reservation->cancelled_at?->format('Y-m-d H:i:s')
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

        $boombaan = auth()->guard('passengers_api')->user();
        
        if ($boombaan->type !== \App\Models\Passenger::TYPE_BOOMBAAN) {
            return response()->json(['error' => 'Access denied'], 403);
        }

        $request->validate([
            'reason' => 'nullable|string|max:500'
        ]);

        // بررسی اینکه رزرو متعلق به اقامتگاه‌های بومبان است
        $accommodationIds = Accommodation::where('boombaan_id', $boombaan->id)->pluck('id');
        
        $reservation = AccommodationReservation::whereIn('accommodation_id', $accommodationIds)
            ->findOrFail($id);

        if (!in_array($reservation->status, ['awaiting_host', 'awaiting_payment', 'paid'])) {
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
                'boombaan'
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
                'status_label' => AccommodationReservation::STATUSES[$reservation->status],
                'cancelled_at' => $reservation->cancelled_at->format('Y-m-d H:i:s')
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
    
    public function recentReservations(Request $request)
    {
        // بررسی احراز هویت بومبان
        if (!auth()->guard('passengers_api')->check()) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $boombaan = auth()->guard('passengers_api')->user();
        
        // بررسی نوع کاربر
        if ($boombaan->type !== \App\Models\Passenger::TYPE_BOOMBAAN) {
            return response()->json(['error' => 'Access denied. Only boombaan users can access this endpoint.'], 403);
        }

        // دریافت اقامتگاه‌های بومبان
        $accommodationIds = Accommodation::where('boombaan_id', $boombaan->id)->pluck('id');

        if ($accommodationIds->isEmpty()) {
            return response()->json([
                'data' => [],
                'message' => 'No accommodations found for this boombaan'
            ]);
        }

        // ابتدا رزروهای 48 ساعت اخیر را بررسی می‌کنیم
        $recentReservations = AccommodationReservation::whereIn('accommodation_id', $accommodationIds)
            ->where('created_at', '>=', now()->subHours(48))
            ->with([
                'passenger:id,full_name,mobile,type',
                'accommodation:id,name',
                'guests:id,reservation_id,full_name,national_code'
            ])
            ->orderBy('created_at', 'desc')
            ->get();

        // اگر کمتر از 4 رزرو در 48 ساعت اخیر داریم، همه رزروها را برگردان
        if ($recentReservations->count() < 4) {
            $reservations = AccommodationReservation::whereIn('accommodation_id', $accommodationIds)
                ->with([
                    'passenger:id,full_name,mobile,type',
                    'accommodation:id,name',
                    'guests:id,reservation_id,full_name,national_code'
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
                'nights' => \Carbon\Carbon::parse($reservation->checkin)->diffInDays(\Carbon\Carbon::parse($reservation->checkout), false),
                // مشخصات کاربر
                'user_details' => $reservation->passenger ? [
                    'id' => $reservation->passenger->id,
                    'full_name' => $reservation->passenger->full_name,
                    'mobile' => $reservation->passenger->mobile,
                ] : null,
                
                // موضوع (اقامتگاه)
                'subject' => $reservation->accommodation ? [
                    'accommodation_name' => $reservation->accommodation->name,
                    'accommodation_id' => $reservation->accommodation->id,
                    'checkin' => $reservation->checkin,
                    'checkout' => $reservation->checkout,
                    'guests_count' => $reservation->guests_count,
                                        'main_image' => $reservation->accommodation->main_images,

                    'images' => $reservation->accommodation->images ? $reservation->accommodation->images->map(function ($image) {
                        return [
                            'url' => asset('storage/' . $image->image),
                        ];
                    }) : null,

                ] : null,
                
                // نوع کاربر
                'user_type' => $reservation->passenger ? $this->getUserTypeLabel($reservation->passenger->type) : null,
                
                // تاریخ ثبت
                'registration_date' => $reservation->created_at->format('Y-m-d H:i:s'),
                'registration_date_persian' => verta($reservation->created_at)->format('Y/m/d H:i'),
                
                // وضعیت رزرو
                'reservation_status' => [
                    'status' => $reservation->status,
                    'status_label' => AccommodationReservation::STATUSES[$reservation->status] ?? $reservation->status,
                ],
                
                // اطلاعات مالی
                'financial' => [
                    'final_price' => $reservation->final_price,
                    'payment_type' => $reservation->payment_type ? AccommodationReservation::PAYMENT_TYPES[$reservation->payment_type] : null,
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
                'can_approve' => in_array($reservation->status, ['awaiting_host']),
                'can_reject' => in_array($reservation->status, ['awaiting_host']),
                'can_cancel' => in_array($reservation->status, ['awaiting_host', 'awaiting_payment', 'paid']),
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
}
