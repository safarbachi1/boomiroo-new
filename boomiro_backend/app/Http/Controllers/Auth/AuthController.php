<?php

namespace App\Http\Controllers\Auth;

use App\Models\Passenger;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use App\Http\Services\FileService;
use Illuminate\Support\Facades\Hash;
use App\Services\AlertService;
use Illuminate\Validation\ValidationException;
use Kavenegar\Laravel\Facade as Kavenegar;


class AuthController extends Controller
{
    public function checkMobile(Request $request)
    {
        $request->validate([
            'mobile' => [
                'required',
                'digits:11',
                'regex:/^09[0-9]{9}$/', // باید با 09 شروع شود و 11 رقم باشد
            ],
        ], [
            'mobile.required' => 'شماره موبایل الزامی است.',
            'mobile.digits' => 'شماره موبایل باید دقیقاً ۱۱ رقم باشد.',
            'mobile.regex' => 'فرمت شماره موبایل معتبر نیست. (مثلاً: 09123456789)',
        ]);
    
        $exists = Passenger::where('mobile', $request->mobile)->exists();
    
        return response()->json([
            'registered' => $exists,
            'step' => $exists ? 'login' : 'otp',
        ]);
    }

    public function login(Request $request)
    {
        $request->validate([
            'mobile' => 'required|digits:11',
            'password' => 'required',
        ]);

        $user = Passenger::where('mobile', $request->mobile)->first();

        if (! $user || ! Hash::check($request->password, $user->password)) {
            return response()->json(['message' => 'رمز عبور اشتباه است'], 401);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json(['token' => $token, 'user' => $user]);
    }
    public function sendOtp(Request $request)
    {
        $request->validate(['mobile' => 'required|digits:11']);

        $code = rand(10000, 99999); // ساخت OTP تصادفی

        cache()->put('otp_' . $request->mobile, $code, now()->addMinutes(3));

        try {
            $sender = "2000100030050"; // شماره فرستنده تایید شده در پنل Kavenegar
            $receptor = $request->mobile;
            
            $websiteUrl = config('filament-easy-footer.website_url', config('app.url', 'https://boomiro.com'));
            $message = "به بومیرو خوش آمدید\nکد تایید شما: $code\nبومیرو، مرجع اقامتگاه‌های بومی ایران\n$websiteUrl";

            $result = Kavenegar::Send($sender, $receptor, $message);

            return response()->json(['message' => 'کد تایید ارسال شد']);
        } catch (\Kavenegar\Exceptions\ApiException $e) {
            return response()->json([
                'message' => 'خطا در ارسال پیامک',
                'error' => $e->getMessage()
            ], 500);
        } catch (\Kavenegar\Exceptions\HttpException $e) {
            return response()->json([
                'message' => 'عدم ارتباط با سرویس پیامک',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function verifyOtp(Request $request)
    {
        $request->validate([
            'mobile' => 'required|digits:11',
            'otp' => 'required|digits:5',
        ]);

        // بررسی وجود کد OTP در کش
        $code = cache()->get('otp_' . $request->mobile);

        if ($code != $request->otp) {
            return response()->json([
                'message' => 'کد واردشده نادرست است',
                'success' => false
            ], 401);
        }

        // بررسی اینکه کاربر قبلاً ثبت نام کرده یا نه
        $userExists = Passenger::where('mobile', $request->mobile)->exists();

        return response()->json([
            'message' => 'تایید شد',
            'success' => true,
            'step' => $userExists ? 'reset-password' : 'register'
        ]);
    }
    
    public function completeRegister(Request $request)
    {
        $errors = [];

        $fields = [
            'full_name',
            'landline',
            'password',
            'state',
            'gender',
            'email',
            'province_id',
            'passport_code',
            'city_id',
            'address',
            'birth_date',
            'wallet_amount',
            'avatar'
        ];
        $existingUser = Passenger::where('mobile', $request->mobile)->first();
        if ($existingUser) {
            $errors['mobile'][] = 'این شماره موبایل قبلاً ثبت شده است.';
        }
        if (!$request->filled('password')) {
            $errors["password"][] = "رمز عبور الزامی ست.";
        } else {
            $password = $request->password;
            $number = preg_match('@[0-9]@', $password);
            $uppercase = preg_match('@[A-Z]@', $password);
            $lowercase = preg_match('@[a-z]@', $password);

            if (strlen($password) < 8 || !$number || !$uppercase || !$lowercase) {
                $errors["password"][] = "رمز عبور باید حداقل شامل ۸ کاراکتر، یک حرف بزرگ، یک حرف کوچک و عدد باشد.";
            }
        }

        $requiredFields = ['full_name', 'state', 'gender', 'province_id', 'city_id'];
        foreach ($requiredFields as $field) {
            if (!$request->filled($field)) {
                $errors[$field][] = "فیلد {$field} الزامی است.";
            }
        }

        if (!empty($errors)) {
            return response()->json([
                "response" => 202,
                "description" => "has errors",
                "errors" => $errors
            ]);
        }

        $user = new Passenger();
        $user->full_name = $request->full_name;
        $user->mobile = $request->mobile;
        $user->landline = $request->landline;
        $user->password = Hash::make($request->password);
        $user->state = $request->state;
        $user->gender = $request->gender;
        $user->email = $request->email;
        $user->province_id = $request->province_id;
        $user->passport_code = $request->passport_code;
        $user->city_id = $request->city_id;
        $user->address = $request->address;
        $user->birth_date = $request->birth_date;
        $user->wallet_amount = $request->wallet_amount;
        if ($request->file('avatar')) {
            $user->avatar = FileService::moveToPublic(
                $request->file('avatar'),
                uniqid() . \Illuminate\Support\Str::random(8),
                'UserAvatar',
                ''
            );
        }

        $user->save();

        try {
            \App\Events\UserRegistered::dispatch($user);
        } catch (\Throwable $notificationException) {
            \Illuminate\Support\Facades\Log::error(
                'UserRegistered notification dispatch failed',
                [
                    'passenger_id' => $user->id,
                    'error' => $notificationException->getMessage(),
                ]
            );
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'ok' => true,
            'response' => 200,
            'type' => 'bearer',
            'token' => $token,
            'user' => $user,
            'message' => 'ثبت‌نام با موفقیت انجام شد.'
        ]);
    }
    public function forgot_password_step(Request $request)
    {
        $mobile = $request->mobile;
        $code = $request->code;
        $newPassword = $request->new_password;
        $passwordConfirm = $request->password_confirm;

        $errors = [];

        if (!$mobile) {
            $errors["mobile"][] = "شماره همراه الزامی ست.";
        }

        if (!preg_match("/^09[0-9]{9}$/", $mobile)) {
            $errors["mobile"][] = "شماره همراه نامعتبر است.";
        }

        if (!$code) {
            $errors["code"][] = "کد 5 رقمی الزامی ست.";
        }

        if (!$newPassword || !$passwordConfirm) {
            $errors["password"][] = "رمز عبور و تکرار آن الزامی ست.";
        }

        if ($newPassword !== $passwordConfirm) {
            $errors["password"][] = "رمز عبور و تکرار آن تطابق ندارند.";
        }

        if (strlen($newPassword) < 6) {
            $errors["password"][] = "رمز عبور باید حداقل 6 رقم باشد.";
        }

        if ($errors) {
            return response()->json(["response" => 400, "errors" => $errors], 400);
        }

        $cachedCode = cache()->get('otp_' . $mobile);

        if (!$cachedCode || $cachedCode != $code) {
            return response()->json(["response" => 400, "errors" => ["code" => ["کد نامعتبر یا منقضی شده است."]]], 400);
        }

        $passenger = Passenger::where("mobile", $mobile)->first();
        if (!$passenger) {
            return response()->json(["response" => 400, "errors" => ["mobile" => ["کاربر یافت نشد."]]], 400);
        }

        $passenger->password = Hash::make($newPassword);
        $passenger->save();

        cache()->forget('otp_' . $mobile);

        $token = $passenger->createToken('auth_token')->plainTextToken;

        return response()->json([
            "response" => 200,
            "description" => "رمز با موفقیت تغییر کرد و کاربر وارد شد.",
            "token" => $token,
            "user" => $passenger,
        ], 200);
    }
    public function check_token(Request $request)
    {
        $user = $request->user()->toArray();
        unset($user['password']);
        $user['type_string'] = Passenger::TYPES[$user['type']] ?? null;
        $user['addresses'] = $request->user()->addresses;
        $user['avatar'] = $request->user()->avatar ? asset($request->user()->avatar) : null;
        $user['national_card_image'] = $request->user()->national_card_image ? asset($request->user()->national_card_image) : null;
        $user['birth_certificate_image'] = $request->user()->birth_certificate_image ? asset($request->user()->birth_certificate_image) : null;
        $user['tour_leader_card_image'] = $request->user()->tour_leader_card_image ? asset($request->user()->tour_leader_card_image) : null;

        // اضافه کردن اطلاعات بومبان اگر کاربر بومبان باشد
        if ($user['type'] === Passenger::TYPE_BOOMBAAN) {
            $user['boombaan_stats'] = $this->getBoombaanStats($request->user());
        }

        // اضافه کردن اطلاعات تور لیدر اگر کاربر تور لیدر باشد
        if ($user['type'] === Passenger::TYPE_TOUR_LEADER) {
            $user['tour_leader_stats'] = $this->getTourLeaderStats($request->user());
        }

        // اضافه کردن نقش‌های در دسترس
        $user['available_roles'] = $this->getAvailableRoles($request->user());
        $user['current_role'] = $this->getCurrentRole($request->user());
        $alertCount = (new AlertService())->getUnreadCount($request->user());
        $user['alert_count'] = $alertCount;

        return response()->json([
            'response' => 200,
            'description' => 'success',
            'user' => $user,
        ]);
    }

    /**
     * دریافت آمار بومبان
     */
    private function getBoombaanStats($user)
    {
        // دریافت اقامتگاه‌های فعال
        $activeAccommodationsCount = \App\Models\Accommodation::where('boombaan_id', $user->id)
            ->where('status', 1)
            ->where('status_step', 'published')
            ->count();

        // دریافت رزروهای امروز
        $today = now()->format('Y-m-d');
        $todayReservationsCount = \App\Models\AccommodationReservation::whereHas('accommodation', function($query) use ($user) {
                $query->where('boombaan_id', $user->id);
            })
            ->where(function($query) use ($today) {
                $query->where('checkin', $today)
                      ->orWhere('checkout', $today)
                      ->orWhere(function($q) use ($today) {
                          $q->where('checkin', '<=', $today)
                            ->where('checkout', '>=', $today);
                      });
            })
            ->count();

        // محاسبه درآمد کل بدست آمده
        $accommodationIds = \App\Models\Accommodation::where('boombaan_id', $user->id)->pluck('id');
        
        $totalEarnedIncome = \App\Models\AccommodationReservation::whereIn('accommodation_id', $accommodationIds)
            ->where('status', 'paid')
            ->sum('final_price');

        // محاسبه درآمد بلوکه شده
        $blockedIncome = \App\Models\AccommodationReservation::whereIn('accommodation_id', $accommodationIds)
            ->whereIn('status', ['paid', 'in_progress'])
            ->where('checkout', '>', now())
            ->sum('final_price');

        return [
            'active_accommodations_count' => $activeAccommodationsCount,
            'today_reservations_count' => $todayReservationsCount,
            'total_earned_income' => $totalEarnedIncome,
            'blocked_income' => $blockedIncome,
            'available_income' => $totalEarnedIncome - $blockedIncome,
        ];
    }

    /**
     * دریافت آمار تور لیدر
     */
    private function getTourLeaderStats($user)
{
    // تعداد تورهای فعال لیدر
    $activeToursCount = \App\Models\Tour::where('tour_leader_id', $user->id)
        ->where('status', 'published')
        ->count();

    // تاریخ امروز
    $today = now()->format('Y-m-d');

    // رزروهای مربوط به تورهایی که امروز در حال برگزاری هستند
    $todayReservationsCount = \App\Models\TourReservation::whereHas('tour', function($query) use ($user, $today) {
            $query->where('tour_leader_id', $user->id)
                  ->where(function($q) use ($today) {
                      $q->whereDate('departure_at', $today)
                        ->orWhereDate('return_at', $today)
                        ->orWhere(function($sub) use ($today) {
                            $sub->whereDate('departure_at', '<=', $today)
                                ->whereDate('return_at', '>=', $today);
                        });
                  });
        })
        ->count();

    // شناسه تورهای لیدر
    $tourIds = \App\Models\Tour::where('tour_leader_id', $user->id)->pluck('id');

    // درآمد کل تأیید شده
    $totalEarnedIncome = \App\Models\TourReservation::whereIn('tour_id', $tourIds)
        ->where('status', 'paid')
        ->sum('final_price');

    // درآمد بلوکه شده (تورها هنوز به اتمام نرسیده‌اند)
    $blockedIncome = \App\Models\TourReservation::whereHas('tour', function($q) use ($user) {
            $q->where('tour_leader_id', $user->id)
              ->where('return_at', '>', now());
        })
        ->whereIn('status', ['paid', 'in_progress'])
        ->sum('final_price');

    // خروجی نهایی
    return [
        'active_tours_count'       => $activeToursCount,
        'today_reservations_count' => $todayReservationsCount,
        'total_earned_income'      => $totalEarnedIncome,
        'blocked_income'           => $blockedIncome,
        'available_income'         => $totalEarnedIncome - $blockedIncome,
    ];
}




    /**
     * دریافت نقش‌های در دسترس کاربر
     */
    private function getAvailableRoles($user)
    {
        $roles = ['traveler']; // همه کاربران مسافر هستند

        if ($user->isBoombaan()) {
            $roles[] = 'boombaan';
        }

        if ($user->isTourLeader()) {
            $roles[] = 'tour_leader';
        }

        if ($user->isAdmin()) {
            $roles[] = 'admin';
        }

        return $roles;
    }

    /**
     * تعیین نقش فعلی کاربر
     */
    private function getCurrentRole($user)
    {
        if ($user->isAdmin()) {
            return 'admin';
        } elseif ($user->isBoombaan()) {
            return 'boombaan';
        } elseif ($user->isTourLeader()) {
            return 'tour_leader';
        } else {
            return 'traveler';
        }
    }
}
