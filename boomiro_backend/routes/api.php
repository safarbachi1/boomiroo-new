<?php

use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\Auth\forgetPasswordController;
use App\Http\Controllers\SwaggerController;
use App\Http\Controllers\API\ChatController;
use App\Http\Controllers\API\ChatMessageController;
use App\Models\Location\City;
use App\Models\Location\Province;
use App\Http\Controllers\API\AnnouncementController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\API\BannerController;
use App\Http\Controllers\API\BoomigramWinnerVideoController;
use App\Http\Controllers\API\AccommodationController;
use App\Http\Controllers\API\AccommodationReservationController;
use App\Http\Controllers\API\AccommodationStepController;
use App\Http\Controllers\API\BoombaanReservationController;
use App\Http\Controllers\API\TourReservationController;
use App\Http\Controllers\API\AboutUsController;
use App\Http\Controllers\API\BlogController;
use App\Http\Controllers\API\SmartSearchController;
use App\Http\Controllers\API\ReviewController;
use App\Http\Controllers\API\FavoriteController;
use App\Http\Controllers\API\FaqController;
use App\Http\Controllers\API\HomeController;
use App\Http\Controllers\API\TourController;
use App\Http\Controllers\API\PricingCalendarController;
use App\Http\Controllers\API\InvoiceController;
use App\Http\Controllers\API\TravelerController;
use App\Http\Controllers\API\ProfileController;
use App\Http\Controllers\API\PaymentController;
use App\Http\Controllers\API\BoombaanController;
use App\Http\Controllers\API\AlertController;
use App\Http\Controllers\API\TourLeaderController;
use App\Http\Controllers\API\TourLeaderReservationController;
use App\Http\Controllers\API\FinancialController;
use App\Http\Controllers\API\InstallmentPaymentController;
use App\Models\Discount;
use Illuminate\Support\Carbon;
use App\Http\Resources\BannerResource;
use App\Models\Banner;
use Illuminate\Support\Facades\Cache;


Route::middleware(['auth:sanctum'])->group(function () {
    Route::get('auth/get-me', [AuthController::class, 'check_token'])->name('get-me');

    // Route::post('/accommodation/reserve', [AccommodationReservationController::class, 'store'])
    //     ->name('accommodation.reserve');
    Route::post('/reservations/passenger', [AccommodationReservationController::class, 'storeInfo'])->name('reservations.store');
        Route::post('/reservations/payment', [AccommodationReservationController::class, 'handlePayment'])->name('reservations.handlePayment');
    Route::post('/accommodation/pay-down-payment', [AccommodationReservationController::class, 'payDownPayment']);

    Route::get('/accommodation/reservation/{id}', [AccommodationReservationController::class, 'show'])
        ->name('accommodation.reservation.show');

    Route::get('/accommodation/reservation-status/{id}', [AccommodationReservationController::class, 'status'])
        ->name('accommodation.reservation.status');

    Route::post('/accommodation/reservation/{id}/cancel', [AccommodationReservationController::class, 'cancel'])
        ->name('accommodation.reservation.cancel');

    Route::get('/accommodation/reservations', [AccommodationReservationController::class, 'index'])
        ->name('accommodation.reservations.list');
        
    Route::post('/check-availability', [AccommodationReservationController::class, 'checkAvailability']);
    
    // Tour Reserve
    Route::post('/Tour/reservations/passenger', [TourReservationController::class, 'storeInfo'])->name('Tour.reservations.store');
    Route::post('/Tour/reservations/payment', [TourReservationController::class, 'handlePayment'])->name('Tour.reservations.handlePayment');
    Route::get('/Tour/reservation/{id}', [TourReservationController::class, 'show'])
        ->name('Tour.reservation.show');

    Route::get('/Tour/reservation-status/{id}', [TourReservationController::class, 'status'])
        ->name('Tour.reservation.status');

    Route::post('/Tour/reservation/{id}/cancel', [TourReservationController::class, 'cancel'])
        ->name('Tour.reservation.cancel');
    
    Route::post('/Tour/pay-down-payment', [TourReservationController::class, 'payDownPayment']);
        
    Route::get('/Tour/reservations', [TourReservationController::class, 'index'])
        ->name('Tour.reservations.list');
    Route::post('/Tour/check-availability', [TourReservationController::class, 'checkAvailability']);

});

// Accommodation Step-by-Step Creation Routes
Route::prefix('accommodation-steps')->middleware('auth:passengers_api')->group(function () {
    Route::post('/start', [AccommodationStepController::class, 'start']);
    Route::post('/{id}/step1', [AccommodationStepController::class, 'step1']);
    Route::post('/{id}/step2', [AccommodationStepController::class, 'step2']);
    Route::post('/{id}/step3', [AccommodationStepController::class, 'step3']);
    Route::post('/{id}/step4', [AccommodationStepController::class, 'step4']);
    Route::post('/{id}/step5', [AccommodationStepController::class, 'step5']);
    Route::post('/{id}/step6', [AccommodationStepController::class, 'step6']);
    Route::post('/{id}/step7', [AccommodationStepController::class, 'step7']);
    Route::post('/{id}/step8', [AccommodationStepController::class, 'step8']);
    Route::get('/{id}/status', [AccommodationStepController::class, 'status']);
});

// Get Full Accommodation Details (Public API)
Route::get('/accommodation/{id}', [AccommodationStepController::class, 'getFullAccommodation']);

// Accommodation List APIs for Dropdowns
Route::prefix('accommodation-lists')->group(function () {
    Route::get('/provinces', [AccommodationStepController::class, 'getProvinces']);
    Route::get('/cities/{provinceId}', [AccommodationStepController::class, 'getCities']);
    Route::get('/villages/{cityId}', [AccommodationStepController::class, 'getVillages']);
    Route::get('/facilities', [AccommodationStepController::class, 'getFacilities']);
    Route::get('/accommodation-types', [AccommodationStepController::class, 'getAccommodationTypes']);
    Route::get('/space-types', [AccommodationStepController::class, 'getSpaceTypes']);
    Route::get('/area-types', [AccommodationStepController::class, 'getAreaTypes']);
    Route::get('/permit-types', [AccommodationStepController::class, 'getPermitTypes']);
    Route::get('/sleeping-space-types', [AccommodationStepController::class, 'getSleepingSpaceTypes']);
    Route::get('accommodation/cancellation-policies', [AccommodationStepController::class, 'getCancellationPolicies']);
});

Route::prefix('reviews')->group(function () {
    Route::post('/', [ReviewController::class, 'store'])->name('reviews.store');
    Route::get('{type}/{id}', [ReviewController::class, 'list'])->name('reviews.list'); // GET /reviews/accommodations/5
    Route::post('{id}/reply', [ReviewController::class, 'reply'])->name('reviews.reply')->middleware('auth:passengers_api');
    Route::get('{user_type}', [ProfileController::class, 'mergedReviews']);

});
Route::prefix('gift-codes')->middleware('auth:passengers_api')->group(function () {
    Route::post('/apply', [\App\Http\Controllers\API\GiftCodeController::class, 'apply']);
    Route::post('/validate', [\App\Http\Controllers\API\GiftCodeController::class, 'validate']);
    Route::get('/my-usage', [\App\Http\Controllers\API\GiftCodeController::class, 'myUsageHistory']);
    Route::get('/wallet-info', [\App\Http\Controllers\API\GiftCodeController::class, 'walletInfo']);
});
Route::prefix('payment')->group(function () {
    Route::get('/redirectToPayment/{type}/{id}/{gateway?}', [PaymentController::class, 'redirect_to_payment'])->name('redirect_to_payment');
    Route::get('/paymentCallback', [PaymentController::class, 'payment_callback']);
Route::post('/paymentCallback', [PaymentController::class, 'payment_callback']);
    Route::get('/callback', [PaymentController::class, 'payment_callback'])->name('payment_callback');
    Route::post('/callback', [PaymentController::class, 'payment_callback']);
    Route::group(['middleware' => 'auth:passengers_api'], function () {
        Route::get('/wallet-charge/{amount}/{gateway?}', [PaymentController::class, 'wallet_charge'])->name('wallet_charge');
    });
    
        // روت تستی برای هدایت مستقیم به درگاه پرداخت (برای تست سریع)


    // روت تستی برای نمایش جزئیات دقیق درخواست (برای دیباگ)


    // روت تستی برای بررسی اتصال به درگاه پرداخت

});
Route::middleware('auth:sanctum')->prefix('passenger')->group(function () {
    Route::get('/wallet', [ProfileController::class, 'wallet']);
    Route::post('change_profile', [ProfileController::class, 'passenger_change_profile'])->name('passenger_change_profile');

    Route::get('/favorites/list', [FavoriteController::class, 'list']);
    Route::post('/transactions', [ProfileController::class, 'passenger_transactions'])->name('passenger_transactions');
    Route::post('/change_password', [ProfileController::class, 'passenger_change_password'])->name('passenger_change_password');
    Route::get('/reviews', [ProfileController::class, 'myReviews']);

    Route::get('/reservations', [ProfileController::class, 'mergedReservations'])->name('passenger.reservations.index');
    Route::get('/favorites', [ProfileController::class, 'mergedFavorites']);
    Route::get('/installments', [ProfileController::class, 'mergedInstallments']);
    // سایر مسیرهای پروفایل
    Route::get('/profile-options', [ProfileController::class, 'getProfileOptions'])->name('passenger.profile.options');
    Route::get('/educations', [ProfileController::class, 'getEducations'])->name('passenger.educations');
    Route::get('/religions', [ProfileController::class, 'getReligions'])->name('passenger.religions');
    Route::get('/mazhabs', [ProfileController::class, 'getMazhabs'])->name('passenger.mazhabs');
    Route::get('/bank-types', [ProfileController::class, 'getBankTypes'])->name('passenger.bank_types');
    Route::get('/provinces', [ProfileController::class, 'getProvinces'])->name('passenger.provinces');
    Route::get('/cities/{provinceId}', [ProfileController::class, 'getCitiesByProvince'])->name('passenger.cities');
});
Route::prefix('installments')->group(function () {

    // عملیات واقعی پرداخت با POST (امن)
    Route::post('{installmentPayment}/pay', [InstallmentPaymentController::class, 'payWithGateway'])
        ->name('installments.pay');
    Route::post('{installmentPayment}/wallet', [InstallmentPaymentController::class, 'payWithWallet'])
        ->name('installments.wallet');

    // مسیر GET فقط برای تست و جلوگیری از MethodNotAllowed



});

Route::middleware('auth:sanctum')->prefix('boombaan')->group(function () {
    Route::get('/stats-dashboard', [BoombaanController::class, 'statsDashboard']);
    Route::get('/stats-pie', [BoombaanController::class, 'statsPie']);
    Route::get('/stats-yearly', [BoombaanController::class, 'statsYearly']);
    Route::get('/stats-statics', [BoombaanController::class, 'statsStatics']);
    Route::get('/stats-reservations-chart', [BoombaanController::class, 'statsReservationsChart']);
    Route::get('/stats-income-chart', [BoombaanController::class, 'statsIncomeChart']);
    Route::get('/stats-reviews', [BoombaanController::class, 'statsReviews']);
     Route::get('/accommodations', [BoombaanController::class, 'myAccommodations']);
    Route::post('/accommodations', [BoombaanController::class, 'createAccommodation']);
    Route::post('/accommodations/{id}/toggle-status', [BoombaanController::class, 'toggleAccommodationStatus']);
    Route::get('/accommodations/{id}/reservations', [BoombaanController::class, 'reservations']);
    Route::post('/accommodations/{id}/reservations/{res_id}/status', [BoombaanController::class, 'updateReservationStatus']);
    Route::post('/reviews/{id}/update-status', [BoombaanController::class, 'updateReviewStatus']);
    Route::get('/reservations', [BoombaanReservationController::class, 'index']);
    Route::get('/reservations/recent', [BoombaanReservationController::class, 'recentReservations']);
    Route::get('/reservations/{id}', [BoombaanReservationController::class, 'show']);
    Route::post('/reservations/{id}/approve', [BoombaanReservationController::class, 'approve']);
    Route::post('/reservations/{id}/reject', [BoombaanReservationController::class, 'reject']);
    Route::post('/reservations/{id}/cancel', [BoombaanReservationController::class, 'cancel']);
    
    Route::get('/financial/dashboard', [FinancialController::class, 'tourLeaderDashboard']);
    Route::get('/financial/transactions', [FinancialController::class, 'getTransactions']);
    Route::get('/financial/summary', [FinancialController::class, 'getSummary']);
    Route::get('/financial/income-blocked', [FinancialController::class, 'getIncomeAndBlocked']);
});
Route::middleware('auth:sanctum')->prefix('tourleader')->group(function () {
    Route::get('/stats-dashboard', [TourLeaderController::class, 'statsDashboard']);
    Route::get('/stats-pie', [TourLeaderController::class, 'statsPie']);
    Route::get('/stats-yearly', [TourLeaderController::class, 'statsYearly']);
    Route::get('/stats-statics', [TourLeaderController::class, 'statsStatics']);
    Route::get('/stats-reservations-chart', [TourLeaderController::class, 'statsReservationsChart']);
    Route::get('/stats-income-chart', [TourLeaderController::class, 'statsIncomeChart']);
    Route::get('/stats-reviews', [TourLeaderController::class, 'statsReviews']);
    Route::get('/tours', [TourLeaderController::class, 'myTours']);
    Route::get('/tours/{id}/reservations', [TourLeaderController::class, 'reservations']);
    Route::post('/tours/{id}/reservations/{res_id}/status', [TourLeaderController::class, 'updateReservationStatus']);
    Route::post('/reviews/{id}/update-status', [TourLeaderController::class, 'updateReviewStatus']);
    Route::get('/reservations', [TourLeaderReservationController::class, 'index']);
    Route::get('/reservations/recent', [TourLeaderReservationController::class, 'recentReservations']);
    Route::get('/reservations/{id}', [TourLeaderReservationController::class, 'show']);
    Route::post('/reservations/{id}/approve', [TourLeaderReservationController::class, 'approve']);
    Route::post('/reservations/{id}/reject', [TourLeaderReservationController::class, 'reject']);
    Route::post('/reservations/{id}/cancel', [TourLeaderReservationController::class, 'cancel']);
    
    Route::get('/financial/dashboard', [FinancialController::class, 'tourLeaderDashboard']);
    Route::get('/financial/transactions', [FinancialController::class, 'getTransactions']);
    Route::get('/financial/summary', [FinancialController::class, 'getSummary']);
    Route::get('/financial/income-blocked', [FinancialController::class, 'getIncomeAndBlocked']);
});
Route::get('/boomigram/winners', [BoomigramWinnerVideoController::class, 'index']);
Route::get('/boomigram/prize-levels', [BoomigramWinnerVideoController::class, 'levels']);

Route::get('/banners', [BannerController::class, 'index']);
Route::post('/favorites/remove', [FavoriteController::class, 'remove']);
Route::post('/favorites/add', [FavoriteController::class, 'add']);
Route::prefix('auth')->group(function () {
    Route::post('check-mobile', [AuthController::class, 'checkMobile']);
     Route::post('login', [AuthController::class, 'login'])
        ->middleware('throttle:api-login');
    Route::post('send-otp', [AuthController::class, 'sendOtp']);
    Route::post('verify-otp', [AuthController::class, 'verifyOtp']);
    Route::post('complete-register', [AuthController::class, 'completeRegister']);
    Route::post('/reset_password', [AuthController::class, 'forgot_password_step'])->name('forgot_password_step');

});

Route::get('/provinces', function (Request $request) {
    return [
        'data' => Province::where('status', 1)->get()
    ];
});

Route::get('/provinces/{province_id}', function (Request $request) {
    $province_id = $request->province_id;
    $province = null;
    if ($province_id) {
        $province = Province::where('id', $province_id)->where('status', 1)->with(['cities'])->first();
    }
    return [
        'data' => $province
    ];
});
Route::post('/contact', function (Request $request) {
    $data = $request->validate([
        'first_name' => 'required|string|max:255',
        'last_name' => 'required|string|max:255',
        'mobile' => 'required|string|max:20',
        'email' => 'nullable|email|max:255',
        'message_type' => 'required|in:technical,reservation,payment,other',
        'message' => 'required|string|min:10',
    ]);

    $message = \App\Models\ContactMessage::create($data);

    $passenger = auth()->guard('passengers_api')->user();
    if (!$passenger) {
        $digits = preg_replace('/\D+/', '', $data['mobile']);
        $withoutZero = ltrim($digits, '0');
        $withZero = '0' . $withoutZero;

        $passenger = \App\Models\Passenger::whereIn('mobile', [$data['mobile'], $digits, $withoutZero, $withZero])->first();
    }

    if ($passenger) {
        $senderType = match ($passenger->type) {
            \App\Models\Passenger::TYPE_TRAVELER => 'traveler',
            \App\Models\Passenger::TYPE_BOOMBAAN => 'boombaan',
            \App\Models\Passenger::TYPE_TOUR_LEADER => 'tour_leader',
            default => 'traveler',
        };

        $topic = match ($data['message_type']) {
            'reservation' => \App\Models\Chat::TOPIC_RESERVATION_STATUS,
            'payment' => \App\Models\Chat::TOPIC_FINANCIAL,
            'technical' => \App\Models\Chat::TOPIC_BUG_REPORT,
            default => \App\Models\Chat::TOPIC_OTHER,
        };

        $adminId = \App\Models\User::first()?->id ?? 1;

        $chat = \App\Models\Chat::create([
            'topic' => $topic,
            'sender_type' => $senderType,
            'sender_id' => $passenger->id,
            'receiver_type' => 'admin',
            'receiver_id' => $adminId,
            'status' => \App\Models\Chat::STATUS_OPEN,
        ]);

        $chat->messages()->create([
            'user_id' => $passenger->id,
            'user_type' => $senderType,
            'message' => $data['message'],
        ]);
    }

    \App\Events\SupportTicketCreated::dispatch($message, $passenger);

    return response()->json(['message' => 'با موفقیت ارسال شد.', 'data' => $message], 201);
});

Route::get('/cities', function (Request $request) {
    $province_id = $request->query('province_id');

    $cities = City::where('status', 1);

    if ($province_id) {
        $cities->where('province_id', $province_id);
    }

    return [
        'data' => $cities->get()
    ];
});
Route::get('/cities/{city_id}', function (Request $request) {
    $city_id = $request->city_id;
    $city = null;
    if ($city_id) {
        $city = City::where('id', $city_id)->where('status', 1)->with(['province'])->first();
    }
    return [
        'data' => $city
    ];
});

Route::get('/notifications', [AnnouncementController::class, 'index']);


// مسیر API صفحه اصلی
Route::get('/home', [HomeController::class, 'index']);
Route::get('/footer', [HomeController::class, 'getFooterData']);


Route::prefix('accommodations')->group(function () {
    Route::post('/search', [AccommodationController::class, 'searchAccommodations']);
    Route::get('/smart-search', [SmartSearchController::class, 'search']);
    Route::get('/filters', [AccommodationController::class, 'accommodationFilters']);
    Route::get('/home-search', [AccommodationController::class, 'homeSearchData']);
    Route::get('/', [AccommodationController::class, 'index']);
    Route::get('/north', [AccommodationController::class, 'northAccommodations']);
    Route::get('/south', [AccommodationController::class, 'southAccommodations']);
    Route::get('/instant-bookings', [AccommodationController::class, 'instantBookings']);
    Route::get('popular', [AccommodationController::class, 'popularAccommodations']);
    Route::get('/featured', [AccommodationController::class, 'featured']);
    Route::get('/{id}', [AccommodationController::class, 'show']);
    

});
Route::get('/nights', [PricingCalendarController::class, 'getNights']);
Route::post('/invoice', [InvoiceController::class, 'calculate']);
Route::post('/Tour/invoice', [TourReservationController::class, 'invoice']);
Route::get('/stats/provinces', [HomeController::class, 'provinceStats']);

Route::prefix('tours')->group(function () {
    Route::post('search', [TourController::class, 'search']);
    Route::get('featured', [TourController::class, 'featured']);
    Route::get('by-category/{category}', [TourController::class, 'byCategory']);
    Route::get('categories', [TourController::class, 'categories']); // اضافه شده
    Route::get('origins', [TourController::class, 'origins']);
    Route::get('destinations', [TourController::class, 'destinations']);
    Route::get('popular', [TourController::class, 'popularDestinations']);
    Route::get('fields', [TourController::class, 'fields']);
    Route::get('{id}', [TourController::class, 'show']);

});

Route::get('/last-minute-discounts', function (Request $request) {
    $planType = $request->query('plan_type', 'accommodation');

    $now = now();
    $oneWeekLater = $now->copy()->addWeek();

    $discounts = Discount::with(['accommodation.province', 'accommodation.city', 'accommodation.village'])
        ->where('type', 'last_minute')
        ->where('plan_type', $planType)
        ->whereBetween('end_at', [$now, $oneWeekLater])
        ->get()
         ->map(function ($discount) use ($now) {
            $data = collect($discount->toArray())
                ->filter(fn($value) => !is_null($value));
            $hoursLeftFloat = $now->floatDiffInHours($discount->end_at, false);

            $hoursLeft = (int) floor($hoursLeftFloat);
            $data['hours_left'] = $hoursLeft;
            if ($discount->accommodation) {
                $accommodation = $discount->accommodation;
                $price = null;
                if ($accommodation->type === 'ecolodge') {
                    $room = $accommodation->rooms->first();
                    if ($room && $room->pricingCalendars->isNotEmpty()) {
                        $price = $room->pricingCalendars->sortBy('specific_date_price')->first()->weekday_price ?? null;
                    }
                } else {
                    if ($accommodation->pricingCalendars->isNotEmpty()) {
                        $price = $accommodation->pricingCalendars->sortBy('specific_date_price')->first()->weekday_price ?? null;
                    }
                }

                $priceAfterDiscount = null;
                if ($price !== null && $discount->percent) {
                    $priceAfterDiscount = round($price - ($price * ($discount->percent / 100)));
                }
                $data['accommodation'] = [
                    'name' => $accommodation->name,
                    'standard_capacity' => $accommodation->standard_capacity,
                    'max_capacity' => $accommodation->max_capacity,
                    'province' => optional($accommodation->province)->name,
                    'city' => optional($accommodation->city)->name,
                    'village' => optional($accommodation->village)->name,
                    'main_image' => $accommodation->main_images ? asset('storage/' . $accommodation->main_images) : null,
                    'price' => $price,
                    'price_after_discount' => $priceAfterDiscount,
                ];
            }

            return $data;
        });

    return response()->json([
        'now' => $now,
        'oneWeekLater' => $oneWeekLater,
        'count' => $discounts->count(),
        'discounts' => $discounts,
    ]);
});
Route::get('/faqs', [FaqController::class, 'index']);
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/chats', [ChatController::class, 'index']);
    Route::post('/chats', [ChatController::class, 'store']);
    Route::get('/chats/{chat}', [ChatController::class, 'show']);

    Route::post('/chats/{chat}/messages', [ChatMessageController::class, 'store']);
    Route::delete('/chats/{chat}/messages/{message}', [ChatMessageController::class, 'destroy']);
});
Route::middleware('auth:sanctum')->prefix('alerts')->group(function () {
    Route::get('/', [AlertController::class, 'index']);
    Route::get('/load-more', [AlertController::class, 'loadMore']);
    Route::get('/unread-count', [AlertController::class, 'unreadCount']);
    Route::post('/{alert}/mark-as-read', [AlertController::class, 'markAsRead']);
    Route::post('/mark-all-as-read', [AlertController::class, 'markAllAsRead']);
    Route::get('/category/{category}', [AlertController::class, 'getByCategory']);
});

Route::get('/about-us', [AboutUsController::class, 'index']);

Route::prefix('blog')->group(function () {
    Route::get('/landing', [BlogController::class, 'landing']);
    Route::get('/posts', [BlogController::class, 'index']);
    Route::get('/posts/search', [BlogController::class, 'search']);
    Route::get('/posts/{slugOrId}', [BlogController::class, 'show']);
});

Route::get('/theme', function () {
    return response()->json([
        'frontend_theme' => \App\Models\Setting::query()->value('frontend_theme') ?: 'classic',
    ]);
});
