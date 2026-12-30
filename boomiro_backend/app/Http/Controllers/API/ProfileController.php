<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Resources\AccommodationResource;
use App\Http\Resources\TourCardResource;
use App\Http\Resources\TourReservationResource;
use App\Http\Resources\AccommodationReservationResource;
use App\Http\Resources\ReservationOnlinePaymentResource;
use App\Http\Resources\PassengerWalletTransactionResource;
use App\Http\Resources\ReviewResource;
use App\Http\Services\FileService;
use App\Models\Passenger;
use App\Models\PassengerWalletTransactions;
use App\Models\ReservationOnlinePayment;
use App\Models\Review;
use Illuminate\Http\Request;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class ProfileController extends Controller
{

    public function passenger_change_profile(Request $request)
    {
        try {
            $user = auth()->guard('passengers_api')->user();

            // ✅ اعتبارسنجی ورودی‌ها
            $validated = $request->validate([
                'full_name'        => 'required|string|max:255',
                'gender'           => 'required|in:0,1',
                'birth_date'       => 'nullable|date|before:today',
                'email' => [
                    'nullable',
                    'email',
                    Rule::unique('passengers', 'email')->ignore($user->id),
                ],
                'mobile' => [
                    'required',
                    'digits:11',
                    Rule::unique('passengers', 'mobile')->ignore($user->id),
                ],
                'national_code' => [
                    'nullable',
                    'string',
                    'size:10',
                    'regex:/^[0-9]{10}$/',
                    Rule::unique('passengers', 'national_code')->ignore($user->id),
                ],
                'landline'         => 'nullable|string|max:15',
                'passport_code'    => 'nullable|string|max:30',
                'sheba_number'     => 'nullable|regex:/^IR\d{24}$/',
                'card_number'      => 'nullable|digits:16',
                'avatar'           => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
                'madrak_file'      => 'nullable|file|mimes:jpg,jpeg,png,pdf|max:4096',
                'national_card_image'      => 'nullable|image|mimes:jpg,jpeg,png|max:4096',
                'birth_certificate_image'  => 'nullable|image|mimes:jpg,jpeg,png|max:4096',
                'tour_leader_card_image'   => 'nullable|image|mimes:jpg,jpeg,png|max:4096',
                'father_name'      => 'nullable|string|max:255',
                'education_id'     => 'nullable|exists:education,id',
                'nationality'      => 'nullable|string|max:100',
                'religion_id'      => 'nullable|exists:religions,id',
                'mazhab_id'        => 'nullable|exists:mazhabs,id',
                'marital_status'   => 'nullable|in:single,married',
                'bank_type'        => 'nullable|exists:bank_types,id',
                'address'          => 'nullable|string|max:500',
                'postal_code'      => 'nullable|digits:10',
            ]);

            if ($request->hasFile('avatar')) {
                $validated['avatar'] = FileService::moveToPublic(
                    $request->file('avatar'),
                    $user->id,
                    'UserAvatar',
                    $user->id
                );
            }

            if ($request->hasFile('madrak_file')) {
                $validated['madrak_file'] = FileService::moveToPublic(
                    $request->file('madrak_file'),
                    $user->id,
                    'UserMadrakFile',
                    $user->id
                );
            }

            if ($request->hasFile('national_card_image')) {
                $validated['national_card_image'] = FileService::moveToPublic(
                    $request->file('national_card_image'),
                    $user->id,
                    'UserNationalCard',
                    $user->id
                );
            }

            if ($request->hasFile('birth_certificate_image')) {
                $validated['birth_certificate_image'] = FileService::moveToPublic(
                    $request->file('birth_certificate_image'),
                    $user->id,
                    'UserBirthCertificate',
                    $user->id
                );
            }

            if ($request->hasFile('tour_leader_card_image')) {
                $validated['tour_leader_card_image'] = FileService::moveToPublic(
                    $request->file('tour_leader_card_image'),
                    $user->id,
                    'UserTourLeaderCard',
                    $user->id
                );
            }

            $user->update($validated);

            return response()->json([
                'ok' => true,
                'message' => 'اطلاعات با موفقیت بروزرسانی شد.',
                'user' => [
                    'full_name'   => $user->full_name,
                    'gender'      => $user->gender,
                    'gender_label' => \App\Models\Passenger::gender[$user->gender] ?? null,
                    'birth_date'  => $user->birth_date,
                    'email'       => $user->email,
                    'mobile'      => $user->mobile,
                    'landline'    => $user->landline,
                    'national_code' => $user->national_code,
                    'passport_code' => $user->passport_code,
                    'sheba_number'  => $user->sheba_number,
                    'card_number'   => $user->card_number,
                    'father_name'   => $user->father_name,
                    'nationality'   => $user->nationality,
                    'type'          => $user->type,
                    'type_string'   => \App\Models\Passenger::TYPES[$user->type] ?? 'نامشخص',
                    'avatar_url'    => $user->avatar ? asset($user->avatar) : null,
                    'national_card_image' => $user->national_card_image ? asset($user->national_card_image) : null,
                    'birth_certificate_image' => $user->birth_certificate_image ? asset($user->birth_certificate_image) : null,
                    'tour_leader_card_image' => $user->tour_leader_card_image ? asset($user->tour_leader_card_image) : null,
                ]
            ], 200);
        } catch (\Throwable $e) {
            return response()->json([
                'ok' => false,
                'message' => 'خطا در بروزرسانی اطلاعات.',
                'error' => config('app.debug') ? $e->getMessage() : null
            ], 400);
        }
    }


    public function wallet()
    {
        return response()->json(['wallet_amount' => auth()->user()->wallet_amount]);
    }
    public function passenger_transactions(Request $request)
    {
        try {
            $passengerId = auth()->guard('passengers_api')->user()->id;

            $pageOnline = $request->input('page_online', 1);
            $perPageOnline = $request->input('per_page_online', 5);

            $pageWallet = $request->input('page_wallet', 1);
            $perPageWallet = $request->input('per_page_wallet', 5);

            $onlinePaginated = ReservationOnlinePayment::whereHas('reservationable', function ($q) use ($passengerId) {
                    $q->where('passenger_id', $passengerId);
                })
                ->latest()
                ->paginate($perPageOnline, ['*'], 'page_online', $pageOnline);

            $walletPaginated = PassengerWalletTransactions::where('passenger_id', $passengerId)
                ->latest()
                ->paginate($perPageWallet, ['*'], 'page_wallet', $pageWallet);

            return response()->json([
                'online' => ReservationOnlinePaymentResource::collection($onlinePaginated)->response()->getData(true),
                'wallet' => PassengerWalletTransactionResource::collection($walletPaginated)->response()->getData(true)
            ]);
        } catch (\Exception $e) {
            return response()->json(['ok' => false, 'message' => $e->getMessage()], 400);
        }
    }

    function passenger_change_password(Request $request)
    {
        try {
            $user = auth()->guard('passengers_api')->user();
            $oldPassword = $request->input('old_password');
            $newPassword = $request->input('new_password');
            $passwordConfirm = $request->input('password_confirm');
            if (!Hash::check($oldPassword, $user->password)) {
                return response()->json(['ok' => false, 'message' => 'رمز عبور فعلی اشتباه است.'], 400);
            }
            if (strlen($newPassword) < 8) {
                return response()->json(['ok' => false, 'message' => 'رمز عبور جدید باید حداقل 8 کاراکتر باشد'], 400);
            }
            if ($newPassword != $passwordConfirm) {
                return response()->json(['ok' => false, 'message' => 'رمز عبور جدید و تاییدیه آن با هم مطابقت ندارند.'], 400);
            }
            $user->password = Hash::make($newPassword);
            $user->save();
            $user_array = $user->toArray();
            $user['type_string'] = Passenger::TYPES[$user['type']];
            unset($user_array['password']);
            return response()->json(['ok' => true, 'user' => $user_array], 200);
        } catch (\Throwable $e) {
            return response()->json(['ok' => false, 'message' => $e->getMessage()], 400);
        }
    }
    // public function myReviews(Request $request)
    // {
    //     $request->validate([
    //         'status' => 'nullable|in:approved,pending',
    //     ]);
    
    //     $perPage = $request->input('per_page', 5);
    //     $passenger = auth()->guard('passengers_api')->user();
    
    //     $query = Review::where('passenger_id', $passenger->id)
    //         ->with(['reviewable', 'images']);
    
    //     if ($request->status === 'approved') {
    //         $query->where('is_approved', true);
    //     } elseif ($request->status === 'pending') {
    //         $query->where('is_approved', false);
    //     }
    
    //     $reviews = $query->latest()->get();
    
    //     $page = LengthAwarePaginator::resolveCurrentPage();
    //     $currentPageItems = $reviews->slice(($page - 1) * $perPage, $perPage)->values();
    
    //     $paginator = new LengthAwarePaginator(
    //         $currentPageItems,
    //         $reviews->count(),
    //         $perPage,
    //         $page,
    //         ['path' => $request->url(), 'query' => $request->query()]
    //     );
    
    //     return response()->json(
    //         ReviewResource::collection($paginator)->response()->getData(true)
    //     );
    // }
    public function myReviews(Request $request)
    {
        $passenger = auth()->guard('passengers_api')->user();
    
        $reviews = Review::where('passenger_id', $passenger->id)
            ->with(['reviewable', 'images'])
            ->latest()
            ->get();
    
        return response()->json([
            'reviews' => ReviewResource::collection($reviews),
        ]);
    }

    public function mergedReservations(Request $request)
    {
        $user = $request->user();

        $pageTour = $request->input('page_tour', 1);
        $pageAccommodation = $request->input('page_accommodation', 1);
        $perPageTour = $request->input('per_page_tour', 5);
        $perPageAccommodation = $request->input('per_page_accommodation', 5);

        $tourPaginated = $user->tourReservations()
            ->latest()
            ->paginate($perPageTour, ['*'], 'page_tour', $pageTour);

        $tourReservations = TourReservationResource::collection($tourPaginated)
            ->response()
            ->getData(true); 

        $accommodationPaginated = $user->accommodationReservations()
            ->latest()
            ->paginate($perPageAccommodation, ['*'], 'page_accommodation', $pageAccommodation);

        $accommodationReservations = AccommodationReservationResource::collection($accommodationPaginated)
            ->response()
            ->getData(true);

        return response()->json([
            'tour_reservations' => $tourReservations,
            'accommodation_reservations' => $accommodationReservations,
        ]);
    }
    public function mergedFavorites(Request $request)
    {
        $passenger = auth()->guard('passengers_api')->user();
    
        $pageAccommodation = $request->input('page_accommodation', 1);
        $perPageAccommodation = $request->input('per_page_accommodation', 5);
    
        $pageDomestic = $request->input('page_domestic', 1);
        $perPageDomestic = $request->input('per_page_domestic', 5);
    
        $pageInternational = $request->input('page_international', 1);
        $perPageInternational = $request->input('per_page_international', 5);
    
        // --- accommodations ---
        $accommodationFavorites = $passenger->favorites()
            ->where('favoritable_type', \App\Models\Accommodation::class)
            ->with('favoritable')
            ->get()
            ->pluck('favoritable')
            ->filter();
    
        $accommodationPaginator = new LengthAwarePaginator(
            $accommodationFavorites->slice(($pageAccommodation - 1) * $perPageAccommodation, $perPageAccommodation)->values(),
            $accommodationFavorites->count(),
            $perPageAccommodation,
            $pageAccommodation,
            ['path' => $request->url(), 'query' => $request->query()]
        );
    
        $accommodations = AccommodationResource::collection($accommodationPaginator)
            ->response()
            ->getData(true);
    
        // --- tours ---
        $tourFavorites = $passenger->favorites()
            ->where('favoritable_type', \App\Models\Tour::class)
            ->with('favoritable')
            ->get()
            ->pluck('favoritable')
            ->filter();
    
        // فیلتر داخلی
        $domesticTours = $tourFavorites->filter(fn($tour) => $tour->trip_type === 'domestic')->values();
        $domesticPaginator = new LengthAwarePaginator(
            $domesticTours->slice(($pageDomestic - 1) * $perPageDomestic, $perPageDomestic)->values(),
            $domesticTours->count(),
            $perPageDomestic,
            $pageDomestic,
            ['path' => $request->url(), 'query' => $request->query()]
        );
        $domestic = TourCardResource::collection($domesticPaginator)
            ->response()
            ->getData(true);
    
        // فیلتر خارجی
        $internationalTours = $tourFavorites->filter(fn($tour) => $tour->trip_type === 'international')->values();
        $internationalPaginator = new LengthAwarePaginator(
            $internationalTours->slice(($pageInternational - 1) * $perPageInternational, $perPageInternational)->values(),
            $internationalTours->count(),
            $perPageInternational,
            $pageInternational,
            ['path' => $request->url(), 'query' => $request->query()]
        );
        $international = TourCardResource::collection($internationalPaginator)
            ->response()
            ->getData(true);
    
        return response()->json([
            'accommodation_favorites' => $accommodations,
            'domestic_tour_favorites' => $domestic,
            'international_tour_favorites' => $international,
        ]);
    }
    public function mergedReviews(Request $request, $UserType)
    {
        // بررسی صحت پارامتر type
        if (!in_array($UserType, ['passenger', 'boombaan', 'tourleader'])) {
            return response()->json([
                'ok' => false,
                'message' => 'Invalid UserType. Use passenger, boomban, or tour_leader'
            ], 400);
        }

        // ورودی‌ها برای صفحه‌بندی
        $pageApproved   = $request->input('page_approved', 1);
        $pagePending    = $request->input('page_pending', 1);
        $pageAll        = $request->input('page_all', 1);

        $perPageApproved = $request->input('per_page_approved', 5);
        $perPagePending  = $request->input('per_page_pending', 5);
        $perPageAll      = $request->input('per_page_all', 5);

        // مشخص کردن query پایه بر اساس نوع
        if ($UserType === 'passenger') {
            $passenger = auth()->guard('passengers_api')->user();
            if (!$passenger) {
                return response()->json(['ok' => false, 'message' => 'Unauthorized (passenger)'], 401);
            }

            // نظرات خود مسافر برای هر دو نوع: اقامتگاه و تور
            $baseQuery = \App\Models\Review::where('passenger_id', $passenger->id);
        } elseif ($UserType === 'boombaan') {
            $user = auth()->guard('passengers_api')->user();
            if (!$user) {
                return response()->json(['ok' => false, 'message' => 'Unauthorized (boomban)'], 401);
            }

            $accommodationIds = \App\Models\Accommodation::where('boombaan_id', $user->id)
                ->where('status', 1)
                ->pluck('id');

            // شناسه تورهای مرتبط با همین اقامتگاه‌ها
            $tourIds = \App\Models\Tour::whereIn('accommodation_id', $accommodationIds)->pluck('id');

            // نظراتی که مربوط به اقامتگاه‌های بومبان یا تورهای زیرمجموعه آن اقامتگاه‌ها هستند
            $baseQuery = \App\Models\Review::where(function ($q) use ($accommodationIds, $tourIds) {
                $q->where(function ($q1) use ($accommodationIds) {
                    $q1->where('reviewable_type', \App\Models\Accommodation::class)
                        ->whereIn('reviewable_id', $accommodationIds);
                })->orWhere(function ($q2) use ($tourIds) {
                    $q2->where('reviewable_type', \App\Models\Tour::class)
                        ->whereIn('reviewable_id', $tourIds);
                });
            });
        } else { // tourleader
            $user = auth()->guard('passengers_api')->user();
            if (!$user) {
                return response()->json(['ok' => false, 'message' => 'Unauthorized (tourleader)'], 401);
            }

            // دریافت تورهای تور لیدر
            $tourIds = \App\Models\Tour::where('tour_leader_id', $user->id)
                ->where('status', 1)
                ->pluck('id');

            // نظراتی که مربوط به تورهای تور لیدر هستند
            $baseQuery = \App\Models\Review::where('reviewable_type', \App\Models\Tour::class)
                ->whereIn('reviewable_id', $tourIds);
        }

        // اضافه کردن روابط مشترک
        $baseQuery = $baseQuery->with([
            'passenger:id,full_name,avatar',
            'images:id,review_id,path',
            'reviewable',
        ])->latest();

        // approved (تأیید شده)
        $approvedPaginated = (clone $baseQuery)
            ->where('is_approved', 1)
            ->paginate($perPageApproved, ['*'], 'page_approved', $pageApproved);

        $approvedReviews = ReviewResource::collection($approvedPaginated)
            ->response()
            ->getData(true);

        // pending (در انتظار تأیید)
        $pendingPaginated = (clone $baseQuery)
            ->where('is_approved', 0)
            ->paginate($perPagePending, ['*'], 'page_pending', $pagePending);

        $pendingReviews = ReviewResource::collection($pendingPaginated)
            ->response()
            ->getData(true);

        // همه
        $allPaginated = (clone $baseQuery)
            ->paginate($perPageAll, ['*'], 'page_all', $pageAll);

        $allReviews = ReviewResource::collection($allPaginated)
            ->response()
            ->getData(true);

        return response()->json([
            'approved_reviews' => $approvedReviews,
            'pending_reviews'  => $pendingReviews,
            'all_reviews'      => $allReviews,
        ]);
    }
   public function mergedInstallments(Request $request)
    {
        $user = $this->getAuthenticatedPassenger();
        if (!$user) {
            return $this->unauthorizedResponse();
        }
    
        $pagination = $this->getPaginationParams($request);
    
        $allInstallments = $this->formatPaginatedResponse(
            $this->getPaginatedPayments($user->id, $pagination['per_all'], $pagination['page_all'])
        );
    
        $paidInstallments = $this->formatPaginatedResponse(
            $this->getPaginatedPayments($user->id, $pagination['per_paid'], $pagination['page_paid'], 1)
        );
    
        $unpaidInstallments = $this->formatPaginatedResponse(
            $this->getPaginatedPayments($user->id, $pagination['per_unpaid'], $pagination['page_unpaid'], 0)
        );
    
        return response()->json([
            'all_installments'   => $allInstallments,
            'paid_installments'  => $paidInstallments,
            'unpaid_installments'=> $unpaidInstallments,
        ]);
    }

    private function getPaginatedPayments($userId, $perPage, $page, $filterPaid = null)
    {
        $query = \App\Models\InstallmentPayment::whereHas('request', function ($q) use ($userId) {
            $q->where('passenger_id', $userId);
        })
            ->with(['request.tour', 'request.accommodation.rooms']);
    
        if (!is_null($filterPaid)) {
            $query->where('is_paid', $filterPaid);
        }
    
        $paginator = $query->paginate($perPage, ['*'], 'page', $page);
    
        $mapped = $paginator->getCollection()->map(function ($payment) {
            $installmentRequest = $payment->request;
            $now = now();
            $dueDate = $payment->due_date ? \Carbon\Carbon::parse($payment->due_date) : null;
    
            return [
                'installment_request_id' => $installmentRequest->id,
                'status' => $installmentRequest->status,
                'status_label' => $installmentRequest->getStatusLabel(),
                'price' => $installmentRequest->price,
                'down_payment' => $installmentRequest->down_payment,
                'installments_count' => $installmentRequest->installments_count,
                'reservation' => $this->formatReservationInfo($installmentRequest),
    
                'installment_number' => $payment->installment_number,
                'amount' => $payment->amount,
                'created_at' => $payment->created_at,
                'created_at_shamsi' => $payment->created_at
                    ? \Ariaieboy\Jalali\Jalali::fromDateTime($payment->created_at)->format('%Y/%m/%d')
                    : null,
                'due_date' => $payment->due_date,
                'due_date_shamsi' => $payment->due_date
                    ? \Ariaieboy\Jalali\Jalali::fromDateTime($payment->due_date)->format('%Y/%m/%d')
                    : null,
                'days_left' => $dueDate ? $now->diffInDays($dueDate, false) : null,
                'is_paid' => $payment->is_paid,
                'paid_at' => $payment->paid_at,
            ];
        });
    
        return new LengthAwarePaginator(
            $mapped,
            $paginator->total(),
            $paginator->perPage(),
            $paginator->currentPage(),
            ['path' => request()->url(), 'query' => request()->query()]
        );
    }

    private function formatReservationInfo($installmentRequest)
    {
        if ($installmentRequest->tour_id) {
            return [
                'id' => $installmentRequest->tour?->id,
                'type' => 'tour',
                'title' => $installmentRequest->tour?->title,
                'tour_leader' => $installmentRequest->tour?->tourLeader?->full_name,
                'main_images' => asset('storage/' . $installmentRequest->tour?->main_images),
            ];
        } elseif ($installmentRequest->accommodation_id) {
            $room = $installmentRequest->accommodation?->rooms?->first();
            return [
                'id' => $installmentRequest->accommodation?->id,
                'type' => 'accommodation',
                'accommodation_name' => $installmentRequest->accommodation?->name,
                'room_name' => $room?->name,
                'boombaan' => $installmentRequest->accommodation?->boombaan?->full_name,
                'main_images' => asset('storage/' . $installmentRequest->accommodation?->main_images),
            ];
        }
        return null;
    }


    private function getAuthenticatedPassenger()
    {
        return auth()->guard('passengers_api')->user();
    }

    private function unauthorizedResponse()
    {
        return response()->json(['ok' => false, 'message' => 'Unauthorized'], 401);
    }

    private function getPaginationParams(Request $request): array
    {
        return [
            'page_all' => $request->input('page_all', 1),
            'page_paid' => $request->input('page_paid', 1),
            'page_unpaid' => $request->input('page_unpaid', 1),
            'per_all' => $request->input('per_page_all', 5),
            'per_paid' => $request->input('per_page_paid', 5),
            'per_unpaid' => $request->input('per_page_unpaid', 5),
        ];
    }

    private function getInstallmentBaseQuery($userId)
    {
        return \App\Models\InstallmentRequest::where('passenger_id', $userId)
            ->with(['payments', 'tour', 'accommodation.rooms'])
            ->latest();
    }

    private function getFlatInstallments($baseQuery)
    {
        $installmentRequests = (clone $baseQuery)->with(['payments', 'tour', 'accommodation.rooms'])->get();
        $flat = [];
        foreach ($installmentRequests as $installmentRequest) {
            foreach ($installmentRequest->payments as $payment) {
                $flat[] = $this->formatFlatInstallment($installmentRequest, $payment);
            }
        }
        return $flat;
    }

    private function formatFlatInstallment($installmentRequest, $payment)
    {
        $now = now();
        $dueDate = $payment->due_date ? \Carbon\Carbon::parse($payment->due_date) : null;
        return [
            'installment_request_id' => $installmentRequest->id,
            'status' => $installmentRequest->status,
            'status_label' => $installmentRequest->getStatusLabel(),
            'price' => $installmentRequest->price,
            'down_payment' => $installmentRequest->down_payment,
            'installments_count' => $installmentRequest->installments_count,
            'reservation' => $this->formatReservationInfo($installmentRequest),
            'installment_number' => $payment->installment_number,
            'amount' => $payment->amount,
            'created_at' => $payment->created_at,
            'created_at_shamsi' => $payment->created_at
                ? \Ariaieboy\Jalali\Jalali::fromDateTime($payment->created_at)->format('%Y/%m/%d')
                : null,
            'due_date' => $payment->due_date,
            'due_date_shamsi' => $payment->due_date
                ? \Ariaieboy\Jalali\Jalali::fromDateTime($payment->due_date)->format('%Y/%m/%d')
                : null,
            'days_left' => $dueDate ? $now->diffInDays($dueDate, false) : null,
            'is_paid' => $payment->is_paid,
            'paid_at' => $payment->paid_at,
        ];
    }
    private function formatPaginatedResponse(LengthAwarePaginator $paginator)
    {
        return [
            'data' => $paginator->items(),
            'links' => [
                'first' => $paginator->url(1),
                'last'  => $paginator->url($paginator->lastPage()),
                'prev'  => $paginator->previousPageUrl(),
                'next'  => $paginator->nextPageUrl(),
            ],
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'from' => $paginator->firstItem(),
                'last_page' => $paginator->lastPage(),
                'links' => $paginator->linkCollection()->toArray(), // 👈 لینک‌های بین صفحه‌ها
                'path' => $paginator->path(),
                'per_page' => $paginator->perPage(),
                'to' => $paginator->lastItem(),
                'total' => $paginator->total(),
            ]
        ];
    }


    private function getPaginatedInstallments($baseQuery, $perPage, $page, $filterPaid = null)
    {
        $formatInstallment = function ($installmentRequest) use ($filterPaid) {
            return [
                'installment_request_id' => $installmentRequest->id,
                'status' => $installmentRequest->status,
                'status_label' => $installmentRequest->getStatusLabel(),
                'price' => $installmentRequest->price,
                'down_payment' => $installmentRequest->down_payment,
                'installments_count' => $installmentRequest->installments_count,
                'reservation' => $this->formatReservationInfo($installmentRequest),
                'installments' => $installmentRequest->payments
                    ->when(!is_null($filterPaid), fn($q) => $q->where('is_paid', $filterPaid))
                    ->map(function ($payment) {
                        $now = now();
                        $dueDate = $payment->due_date ? \Carbon\Carbon::parse($payment->due_date) : null;
                        return [
                            'installment_number' => $payment->installment_number,
                            'amount' => $payment->amount,
                            'created_at' => $payment->created_at,
                            'created_at_shamsi' => $payment->created_at
                                ? \Ariaieboy\Jalali\Jalali::fromDateTime($payment->created_at)->format('%Y/%m/%d')
                                : null,
                            'due_date' => $payment->due_date,
                            'due_date_shamsi' => $payment->due_date
                                ? \Ariaieboy\Jalali\Jalali::fromDateTime($payment->due_date)->format('%Y/%m/%d')
                                : null,
                            'days_left' => $dueDate ? $now->diffInDays($dueDate, false) : null,
                            'is_paid' => $payment->is_paid,
                            'paid_at' => $payment->paid_at,
                        ];
                    }),
            ];
        };

        $query = is_null($filterPaid)
            ? (clone $baseQuery)
            : (clone $baseQuery)->whereHas('payments', fn($q) => $q->where('is_paid', $filterPaid));

        return tap(
            $query->paginate($perPage, ['*'], 'page', $page),
            fn($p) => $p->getCollection()->transform(fn($item) => $formatInstallment($item))
        );
    }
    public function getEducations(): \Illuminate\Http\JsonResponse
    {
        try {
            $educations = \App\Models\Education::query()
                ->select('id', 'name')
                ->get();

            return response()->json([
                'ok' => true,
                'data' => $educations,
            ], 200);
        } catch (\Throwable $e) {
            return response()->json([
                'ok' => false,
                'message' => 'خطا در دریافت لیست مدارک تحصیلی.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 400);
        }
    }

    public function getReligions(): \Illuminate\Http\JsonResponse
    {
        try {
            $religions = \App\Models\Religion::query()
                ->select('id', 'name')
                ->get();

            return response()->json([
                'ok' => true,
                'data' => $religions,
            ], 200);
        } catch (\Throwable $e) {
            return response()->json([
                'ok' => false,
                'message' => 'خطا در دریافت لیست ادیان.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 400);
        }
    }

    public function getMazhabs(): \Illuminate\Http\JsonResponse
    {
        try {
            $mazhabs = \App\Models\Mazhab::query()
                ->select('id', 'name')
                ->get();

            return response()->json([
                'ok' => true,
                'data' => $mazhabs,
            ], 200);
        } catch (\Throwable $e) {
            return response()->json([
                'ok' => false,
                'message' => 'خطا در دریافت لیست مذاهب.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 400);
        }
    }

    public function getBankTypes(): \Illuminate\Http\JsonResponse
    {
        try {
            $bankTypes = \App\Models\BankType::query()
                ->select('id', 'name')
                ->where('active', 1)
                ->get();

            return response()->json([
                'ok' => true,
                'data' => $bankTypes,
            ], 200);
        } catch (\Throwable $e) {
            return response()->json([
                'ok' => false,
                'message' => 'خطا در دریافت لیست بانک‌ها.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 400);
        }
    }

    public function getProvinces(): \Illuminate\Http\JsonResponse
    {
        try {
            $provinces = \App\Models\Province::query()
                ->select('id', 'name', 'name_en')
                ->where('status', 1)
                ->get();

            return response()->json([
                'ok' => true,
                'data' => $provinces,
            ], 200);
        } catch (\Throwable $e) {
            return response()->json([
                'ok' => false,
                'message' => 'خطا در دریافت لیست استان‌ها.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 400);
        }
    }

    public function getCitiesByProvince(Request $request, int $provinceId): \Illuminate\Http\JsonResponse
    {
        try {
            $cities = \App\Models\City::query()
                ->select('id', 'name', 'name_en')
                ->where('province_id', $provinceId)
                ->where('status', 1)
                ->get();

            return response()->json([
                'ok' => true,
                'data' => $cities,
            ], 200);
        } catch (\Throwable $e) {
            return response()->json([
                'ok' => false,
                'message' => 'خطا در دریافت لیست شهرها.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 400);
        }
    }

    public function getProfileOptions(): \Illuminate\Http\JsonResponse
    {
        try {
            $educations = \App\Models\Education::query()
                ->select('id', 'name')
                ->get();

            $religions = \App\Models\Religion::query()
                ->select('id', 'name')
                ->get();

            $mazhabs = \App\Models\Mazhab::query()
                ->select('id', 'name')
                ->get();

            $bankTypes = \App\Models\BankType::query()
                ->select('id', 'name')
                ->where('active', 1)
                ->get();

            $provinces = \App\Models\Province::query()
                ->select('id', 'name', 'name_en')
                ->where('status', 1)
                ->get();

            return response()->json([
                'ok' => true,
                'data' => [
                    'educations' => $educations,
                    'religions' => $religions,
                    'mazhabs' => $mazhabs,
                    'bank_types' => $bankTypes,
                    'provinces' => $provinces,
                    'gender_options' => [
                        ['value' => 0, 'label' => \App\Models\Passenger::gender[0] ?? 'زن'],
                        ['value' => 1, 'label' => \App\Models\Passenger::gender[1] ?? 'مرد'],
                    ],
                    'marital_status_options' => [
                        ['value' => 'single', 'label' => 'مجرد'],
                        ['value' => 'married', 'label' => 'متأهل'],
                    ],
                ],
            ], 200);
        } catch (\Throwable $e) {
            return response()->json([
                'ok' => false,
                'message' => 'خطا در دریافت اطلاعات پروفایل.',
                'error' => config('app.debug') ? $e->getMessage() : null,
            ], 400);
        }
    }


}
