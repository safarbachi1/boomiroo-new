<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\TourCardResource;
use App\Http\Resources\TourReservationResource;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Models\Tour;
use App\Models\TourReservation;
use App\Models\TourReservationGuest;
use App\Models\InstallmentRequest;
use App\Models\InstallmentDocument;
use App\Models\PassengerWalletTransactions;
use App\Http\Services\FileService;
use App\Models\Location\City;
use Ariaieboy\Jalali\Jalali;
use Illuminate\Support\Str;
use Kavenegar\Laravel\Facade as Kavenegar;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use App\Models\Discount;

class TourReservationController extends Controller
{
    public function index(Request $request)
    {
        $perPage = $request->input('per_page', 5);
        $reservations = $request->user()->tourReservations()->latest()->paginate($perPage);
        return TourReservationResource::collection($reservations);
    }
    public function invoice(Request $request)
    {
        $CancelPolicy = [
            'partial_refund_until_48h' => 'از زمان ثبت نام تا 48 ساعت قبل از حرکت تور شامل 70 درصد جریمه می‌شود. از 48 ساعت قبل از سفر تا زمان حرکت تور وجهی عودت داده نمی‌شود*',
            'non_refundable_charter' => 'تور در تمامی ایام به‌صورت چارتر بوده و غیر قابل کنسلی است.*',
        ];
        $request->validate([
            'tour_id' => 'required|exists:tours,id',
            'adults_count' => 'required|integer|min:1',
            'babys_count' => 'nullable|integer|min:0',
            'discount_code' => 'nullable|string',
        ]);

        $tour = \App\Models\Tour::with(['origin_city', 'tourLeader'])->findOrFail($request->tour_id);
        
        $adultCount = $request->adults_count;
        $childCount = $request->babys_count ?? 0;
        $guestsCount = $adultCount + $childCount;

        $departure = $tour->departure_at;
        $return = $tour->return_at;

        $nights = $departure->diffInDays($return);
        $days = $nights + 1;

        // Calculate total price based on adult and child prices
        $adultPrice = $tour->adult_price ?? $tour->base_price;
        $childPrice = $tour->child_price ?? $tour->base_price;
        
        $beforeCodeTotal = ($adultCount * $adultPrice) + ($childCount * $childPrice);

        $codeDiscountAmount = 0;
        if ($request->filled('discount_code')) {
            $codeDiscount = Discount::where('code', $request->discount_code)
                ->where('type', 'code')
                ->where('start_at', '<=', now())
                ->where('end_at', '>=', now())
                ->where(function ($q) use ($tour) {
                    $q->where('applies_to', 'all_tours')
                      ->orWhere('tour_id', $tour->id);
                })
                ->where(function ($q) {
                    $q->whereNull('plan_type')->orWhere('plan_type', 'tour');
                })
                ->first();

            if (!$codeDiscount) {
                return response()->json([
                    'message' => 'کد تخفیف نامعتبر می‌باشد.',
                    'errors' => [
                        'discount_code' => ['کد تخفیف وارد شده معتبر نیست یا منقضی شده است.']
                    ]
                ], 422);
            }

            if ($codeDiscount->percent) {
                $codeDiscountAmount = intval($beforeCodeTotal * $codeDiscount->percent / 100);
            } elseif ($codeDiscount->amount) {
                $codeDiscountAmount = intval($codeDiscount->amount);
            }
        }

        $totalPrice = max(0, $beforeCodeTotal - $codeDiscountAmount);

        return response()->json([
            'tour_title' => $tour->title,
            'origin_city' => $tour->origin_city?->name,
            'destination_cities' => City::whereIn('id', $tour->destination_city_id)->pluck('name'),
            'departure_at' => $departure->toDateString(),
            'return_at' => $return->toDateString(),
            'nights' => $nights,
            'days' => $days,
            'guests_count' => $guestsCount,
            'adult_count' => $adultCount,
            'child_count' => $childCount,
            'adult_price' => $adultPrice,
            'child_price' => $childPrice,
            'before_discount_total' => $beforeCodeTotal,
            'code_discount' => $codeDiscountAmount,
            'total_price' => $totalPrice,
            'rules' => $tour->rules,
            'cancellation_policy' => $CancelPolicy[$tour->cancellation_policy] ?? $tour->cancellation_policy,
            'tour_leader' => [
                'id' => $tour->tourLeader->id ?? null,
                'full_name' => $tour->tourLeader->full_name ?? null,
                'avatar' => $tour->tourLeader->avatar ? asset('storage/' . $tour->tourLeader->avatar) : '',
            ],
            'discounts' => array_values(array_filter([
                $codeDiscountAmount > 0 ? [
                    'type' => 'code',
                    'amount' => $codeDiscountAmount,
                    'description' => "کد تخفیف {$request->discount_code}",
                ] : null,
            ])),
        ]);
    }

    /*  public function storeInfo(Request $request)
    {
        $user = auth()->guard('passengers_api')->user();

        $validator = Validator::make($request->all(), [
            'tour_id' => 'required|exists:tours,id',
            'guests' => 'required|array|min:1',
            'guests.*.full_name' => 'required|string',
            'guests.*.national_code' => 'required|string',
            'guests.*.gender' => 'required|in:0,1',
            'guests.*.birth_date' => 'required|date',
        ]);

        if ($validator->fails()) {
            return response()->json(['ok' => false, 'errors' => $validator->errors()], 422);
        }

        $tour = Tour::find($request->tour_id);
        $guestCount = count($request->guests);

        $reservedCount = $tour->reservations()->where('status', 'paid')->count();
        $remainingCapacity = intval($tour->capacity) - $reservedCount;

        if ($guestCount > $remainingCapacity) {
            return response()->json(['ok' => false, 'message' => 'ظرفیت تور تکمیل شده است.'], 409);
        }



        $trackingCode = 'Boomiro-TOUR-' . str_pad(rand(0, pow(10, 13) - 1), 13, '0', STR_PAD_LEFT);

        $reservation = TourReservation::create([
            'passenger_id' => $user->id,
            'tour_id' => $tour->id,
            'guests_count' => $guestCount,
            'status' => 'awaiting_payment',
            'tracking_code' => $trackingCode,
            'final_price' => $tour->base_price * $guestCount,
        ]);

        foreach ($request->guests as $guest) {
            $reservation->guests()->create($guest);
        }


        try {
            $message = "رزرو شما با کد پیگیری {$trackingCode} با موفقیت ثبت شد. لطفاً جهت پرداخت اقدام نمایید. بومیرو";
            Kavenegar::Send("2000100030050", $user->mobile, $message);
        } catch (\Exception $e) {
        }

        return response()->json([
            'ok' => true,
            'message' => 'رزرو ثبت شد، لطفاً پرداخت را انجام دهید.',
            'reservation_id' => $reservation->id,
            'tracking_code' => $trackingCode,
            'payment_amount' => $reservation->final_price,
        ], 201);
    }

    public function handlePayment(Request $request)
    {
        $user = auth()->guard('passengers_api')->user();

        $validator = Validator::make($request->all(), [
            'reservation_id' => 'required|exists:tour_reservations,id',
            'payment_type' => 'required|in:1,2,3',
            'installment_docs' => 'required_if:payment_type,3|array|min:2',
            'installment_docs.*.type' => 'required_with:installment_docs|string|in:card_id,national_card,shenasname,check',
            'installment_docs.*.file' => 'required_with:installment_docs|file|mimes:jpg,jpeg,png,pdf|max:2048',
        ]);

        if ($validator->fails()) {
            return response()->json(['ok' => false, 'errors' => $validator->errors()], 422);
        }

        $reservation = TourReservation::findOrFail($request->reservation_id);

        if ($reservation->passenger_id !== $user->id || $reservation->status !== 'awaiting_payment') {
            return response()->json(['ok' => false, 'error' => 'رزرو نامعتبر یا قبلاً پرداخت شده است.'], 400);
        }

        $reservation->update(['payment_type' => $request->payment_type]);

        if ($request->payment_type == 3) {
            $installmentRequest = InstallmentRequest::create([
                'passenger_id' => $user->id,
                'tour_id' => $reservation->tour_id,
                'price' => $reservation->final_price,
                'status' => 'pending_review',
                'info' => json_encode([
                    'start' => $reservation->tour->start_date,
                    'end' => $reservation->tour->end_date,
                    'guests_count' => $reservation->guests_count,
                ]),
            ]);

            foreach ($request->file('installment_docs') as $index => $docFile) {
                $type = $request->installment_docs[$index]['type'] ?? null;
                if ($type) {
                    InstallmentDocument::create([
                        'installment_request_id' => $installmentRequest->id,
                        'type' => $type,
                        'path' => FileService::moveToPublic($docFile, uniqid(), 'InstallmentDocs', $installmentRequest->id),
                    ]);
                }
            }

            return response()->json([
                'ok' => true,
                'message' => 'درخواست اقساطی ثبت شد و در انتظار بررسی است.',
            ], 202);
        }

        if ($request->payment_type == 2) {
            if ($user->wallet_amount < $reservation->final_price) {
                return response()->json(['ok' => false, 'error' => ['موجودی کیف پول کافی نیست']], 400);
            }

            $before = $user->wallet_amount;
            $user->wallet_amount -= $reservation->final_price;
            $user->save();

            $reservation->update(['status' => 'paid']);

            PassengerWalletTransactions::create([
                'reservation_id' => $reservation->id,
                'before_wallet' => $before,
                'after_wallet' => $user->wallet_amount,
                'amount' => $reservation->final_price,
                'type' => 2,
                'section' => 2,
                'passenger_id' => $user->id,
                'description' => 'کسر کیف پول برای رزرو تور',
                'passenger_wallet_transactionable_id' => $reservation->id,
                'passenger_wallet_transactionable_type' => get_class($reservation),
            ]);

            return response()->json(['ok' => true, 'message' => 'پرداخت با موفقیت انجام شد.'], 200);
        }

        if ($request->payment_type == 1) {
            return response()->json([
                'ok' => true,
                'payment_url' => route('payment.redirect', ['id' => $reservation->id, 'type' => 'tour'])
            ], 200);
        }

        return response()->json(['ok' => false, 'error' => 'نوع پرداخت نامعتبر است.'], 400);
    } */
    public function storeInfo(Request $request)
    {
        // 1. احراز هویت دقیق‌تر  
        $user = auth()->guard('passengers_api')->user();
        if (!$user) {
            return response()->json([
                'ok' => false,
                'message' => 'احراز هویت ناموفق'
            ], 401);
        }

        // 2. اعتبارسنجی پیشرفته‌تر  
        $validator = Validator::make($request->all(), [
            'tour_id' => [
                'required',
                'exists:tours,id',
                // بررسی وضعیت تور  
                function ($attribute, $value, $fail) {
                    $tour = Tour::find($value);
                    if (!$tour || $tour->status !== 1) {
                        $fail('تور مورد نظر غیرفعال است');
                    }
                }
            ],
            'guests' => 'required|array|min:1|max:10', // محدودیت تعداد مهمانان  
            'guests.*.full_name' => [
                'required',
                'string',
                'max:255',
                'regex:/^[\x{0600}-\x{06FF}\s]+$/u' // فقط حروف فارسی  
            ],
            'guests.*.national_code' => [
                'required',
                'string',
                'size:10',
                'regex:/^[0-9]{10}$/', // اعتبارسنجی کد ملی  
                // بررسی تکراری نبودن کد ملی در این رزرو  
                function ($attribute, $value, $fail) use ($request) {
                    $nationalCodes = collect($request->guests)
                        ->pluck('national_code')
                        ->countBy()
                        ->filter(fn($count) => $count > 1);

                    if ($nationalCodes->isNotEmpty()) {
                        $fail('کدهای ملی تکراری مجاز نیست');
                    }
                }
            ],
            'guests.*.gender' => 'required|in:0,1',
            'guests.*.birth_date' => [
                'required',

            ],
        ], [
            // پیام‌های خطای اختصاصی  
            'guests.*.national_code.regex' => 'فرمت کد ملی نامعتبر است',
            'guests.*.full_name.regex' => 'نام باید فقط شامل حروف فارسی باشد',
        ]);

        // 3. مدیریت خطاهای اعتبارسنجی با جزئیات بیشتر  
        if ($validator->fails()) {
            return response()->json([
                'ok' => false,
                'errors' => $validator->errors(),
                'message' => 'خطا در اعتبارسنجی اطلاعات'
            ], 422);
        }

        // 4. بررسی ظرفیت تور با مکانیزم پیشرفته‌تر  
        $tour = Tour::findOrFail($request->tour_id);
        $guestCount = count($request->guests);

        try {
            // استفاده از قفل برای جلوگیری از مسابقه شرایط  
            DB::beginTransaction();

            $reservedCount = $tour->reservations()
                ->where('status', 'paid')
                ->lockForUpdate() // قفل برای جلوگیری از همزمانی  
                ->count();

            $remainingCapacity = intval($tour->capacity) - $reservedCount;

            // 5. بررسی دقیق‌تر ظرفیت  
            if ($guestCount > $remainingCapacity) {
                DB::rollBack();
                return response()->json([
                    'ok' => false,
                    'message' => 'ظرفیت تور تکمیل شده است',
                    'available_capacity' => $remainingCapacity
                ], 409);
            }

            // 6. تولید کد پیگیری با الگوریتم پیچیده‌تر  
            $trackingCode = null;
            while ($trackingCode == null) {
                $trackingCode = str_pad(rand(0, pow(10, 13) - 1), 13, '0', STR_PAD_LEFT);
                if (TourReservation::where('tracking_code', "Boomiro-TOUR-" . $trackingCode)->count() > 0) {
                    $trackingCode = null;
                }
            }
            $existing = TourReservation::where('tour_id', $tour->id)
                ->where('passenger_id', $user->id)
                ->whereIn('status', ['awaiting_payment', 'awaiting_host', 'installment_pending'])
                ->first();

            if ($existing) {
                return response()->json([
                    'ok' => false,
                    'message' => 'شما یک رزرو ناتمام برای این تور دارید. لطفاً ابتدا آن را تکمیل کنید.',
                ], 409);
            }
            $now = now();
            $sentConfirm =  $now;
            $expireConfirm = $now->copy()->addHour();

            // Calculate Final Price based on ages
            $totalPrice = 0;
            $adultPrice = $tour->adult_price ?? $tour->base_price;
            $childPrice = $tour->child_price ?? $tour->base_price;

            foreach ($request->guests as $guest) {
                $birthDate = Carbon::parse($guest['birth_date']);
                $age = $birthDate->age;
                
                if ($age < 6) {
                    $totalPrice += $childPrice;
                } else {
                    $totalPrice += $adultPrice;
                }
            }

            // 7. ایجاد رزرو با اطلاعات کامل‌تر  
            $reservation = TourReservation::create([
                'passenger_id' => $user->id,
                'tour_id' => $tour->id,
                'guests_count' => $guestCount,
                'status' => 'awaiting_host',
                'tracking_code' => "Boomiro-TOUR-" .  $trackingCode,
                'final_price' => $totalPrice,
                'sent_confirm_date_time' => $sentConfirm,
                'expire_confirm_date_time' => $expireConfirm,
                'additional_info' => json_encode([
                    'ip_address' => $request->ip(),
                    'user_agent' => $request->userAgent()
                ])
            ]);

            // 8. ثبت مهمانان با اعتبارسنجی بیشتر  
            $guestsData = array_map(function ($guest) use ($reservation) {
                return [
                    'tour_reservation_id' => $reservation->id,
                    'full_name' => $guest['full_name'],
                    'national_code' => $guest['national_code'],
                    'gender' => $guest['gender'],
                    'birth_date' => $guest['birth_date'],
                    'created_at' => now(),
                    'updated_at' => now()
                ];
            }, $request->guests);

            TourReservationGuest::insert($guestsData);

            // 9. ارسال پیامک با مدیریت خطای بهتر  
            DB::commit();

            // Unified notifications after successful reservation commit
            try {
                \App\Events\ReservationCreated::dispatch($reservation);
            } catch (\Throwable $notificationException) {
                \Illuminate\Support\Facades\Log::error(
                    'ReservationCreated notification dispatch failed',
                    [
                        'reservation_id' => $reservation->id,
                        'error' => $notificationException->getMessage(),
                    ]
                );
            }
            $hasInstallmentApproval = \App\Models\InstallmentVerification::query()
            ->where('is_verified', true)
            ->where(function ($q) use ($user) {
                $q->where('passenger_id', $user->id)
                ->orWhere('national_code', $user->national_code);
            })
            ->exists();

            return response()->json([
                'ok' => true,
                'message' => $reservation->status
                    ? 'رزرو ثبت شد و منتظر تایید میزبان است.'
                    : 'رزرو ثبت شد، لطفاً پرداخت را انجام دهید.',
                'reservation_id' => $reservation->id,
                'has_installment_approval' => $hasInstallmentApproval,
                'tracking_code' => "Boomiro-TOUR-" . $trackingCode,
                'payment_amount' => $reservation->final_price,
                'expiration_time' => now()->addHours(1)->toDateTimeString() // زمان انقضای رزرو  
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();

            Log::error('Reservation Creation Failed', [
                'user_id' => $user->id,
                'tour_id' => $tour->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'ok' => false,
                'message' => 'خطای سیستمی در ثبت رزرو',
                'error_code' => Str::random(8) // کد پیگیری خطا  
            ], 500);
        }
    }

    protected function validateNationalCode($nationalCode)
    {
        if (strlen($nationalCode) != 10) return false;

        $check = intval(substr($nationalCode, 9, 1));
        $sum = array_sum(
            array_map(
                function ($x, $y) {
                    return $x * $y;
                },
                str_split(substr($nationalCode, 0, 9)),
                range(10, 2)
            )
        );
        $mod = $sum % 11;

        return ($mod < 2 && $check == $mod) || ($mod >= 2 && $check == (11 - $mod));
    }

    public function handlePayment(Request $request)
    {
        $user = auth()->guard('passengers_api')->user();
        if (!$user) {
            return response()->json([
                'ok' => false,
                'message' => 'احراز هویت ناموفق'
            ], 401);
        }

        $validator = Validator::make($request->all(), [
            'reservation_id' => [
                'required',
                'exists:tour_reservations,id',
                // بررسی مالکیت رزرو  
                function ($attribute, $value, $fail) use ($user) {
                    $reservation = TourReservation::find($value);
                    if (!$reservation || $reservation->passenger_id !== $user->id) {
                        $fail('رزرو نامعتبر یا متعلق به شما نیست');
                    }

                    // بررسی وضعیت رزرو  
                    if ($reservation->status !== 'awaiting_payment') {
                        $fail('وضعیت رزرو امکان پرداخت را ندارد');
                    }
                }
            ],
            'payment_type' => 'required|in:1,2,3',
            'installment_docs' => [
                'required_if:payment_type,3',
                'array',
                'min:2',
                function ($attribute, $value, $fail) {
                    foreach ($value as $doc) {
                        if (!isset($doc['type']) || !isset($doc['file'])) {
                            $fail('اطلاعات مدارک ناقص است');
                        }
                    }
                }
            ],
            'installment_docs.*.type' => 'in:card_id,national_card,shenasname,check',
            'installment_docs.*.file' => 'file|mimes:jpg,jpeg,png,pdf|max:2048'
        ], [
            'payment_type.in' => 'نوع پرداخت نامعتبر است',
            'installment_docs.*.file.max' => 'حجم فایل بیش از حد مجاز است'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'ok' => false,
                'errors' => $validator->errors(),
                'message' => 'خطا در اعتبارسنجی اطلاعات پرداخت'
            ], 422);
        }

        // 4. بازیابی رزرو با قفل  
        try {
            DB::beginTransaction();

            $reservation = TourReservation::lockForUpdate()->findOrFail($request->reservation_id);

            // 5. پردازش پرداخت بر اساس نوع  
            $paymentResult = match (intval($request->payment_type)) {
                // پرداخت آنلاین  
                1 => $this->processOnlinePayment($reservation, $user ,$request->gateway ?? 'mellat'),

                // پرداخت از کیف پول  
                2 => $this->processWalletPayment($reservation, $user),

                // پرداخت اقساطی  
                3 => $this->processInstallmentPayment($reservation, $user, $request->installment_docs),

                // نوع پرداخت نامعتبر  
                default => throw new \InvalidArgumentException('نوع پرداخت نامعتبر')
            };

            // 6. ثبت تراکنش و به‌روزرسانی وضعیت  
            $this->recordPaymentTransaction($reservation, $paymentResult);

            DB::commit();

            // Finalize wallet-paid tour reservation after successful commit.
            if (($paymentResult['status'] ?? null) === 'paid') {
                try {
                    \App\Events\ReservationFinalized::dispatch($reservation);
                } catch (\Throwable $notificationException) {
                    \Illuminate\Support\Facades\Log::error(
                        'ReservationFinalized notification dispatch failed after tour wallet payment',
                        [
                            'reservation_id' => $reservation->id,
                            'error' => $notificationException->getMessage(),
                        ]
                    );
                }
            }


            // Notify after installment documents are committed successfully.
            if (($paymentResult['status'] ?? null) === 'awaiting_installment_approval') {
                try {
                    $installmentRequest = \App\Models\InstallmentRequest::query()
                        ->where('reservation_id', $reservation->id)
                        ->where('tour_id', $reservation->tour_id)
                        ->latest('id')
                        ->first();

                    $documentPaths = $installmentRequest
                        ? $installmentRequest->documents()
                            ->pluck('path')
                            ->filter()
                            ->values()
                            ->all()
                        : [];

                    if (! empty($documentPaths)) {
                        \App\Events\DocumentsUploaded::dispatch(
                            $reservation,
                            $documentPaths
                        );
                    }
                } catch (\Throwable $notificationException) {
                    \Illuminate\Support\Facades\Log::error(
                        'DocumentsUploaded notification dispatch failed',
                        [
                            'reservation_id' => $reservation->id,
                            'error' => $notificationException->getMessage(),
                        ]
                    );
                }
            }


            // 7. پاسخ موفقیت آمیز  
            if ($paymentResult['status'] === 'awaiting_installment_approval') {
                return response()->json([
                    'ok' => true,
                    'message' => 'درخواست اقساطی با موفقیت ثبت شد و در انتظار بررسی است.',
                    'status_reservation' => 'awaiting_installment_approval',
                    'status_reservation_label' => 'در انتظار تایید اقساط توسط ادمین',
                    'transaction_id' => $paymentResult['transaction_id'] ?? null
                ], 202);
            }

            // پرداخت آنلاین - برگرداندن URL درگاه پرداخت
            if ($paymentResult['status'] === 'awaiting_payment' && isset($paymentResult['payment_url'])) {
                return response()->json([
                    'ok' => true,
                    'status' => $reservation->status,
                    'status_label' => TourReservation::STATUSES[$reservation->status] ?? $reservation->status,
                    'payment_url' => $paymentResult['payment_url'],
                    'gateway' => $paymentResult['gateway'] ?? null,
                ], 200);
            }

            return response()->json([
                'ok' => true,
                'message' => 'پرداخت با موفقیت انجام شد',
                'status_reservation' => $reservation->status,
                'status_reservation_label' => TourReservation::STATUSES[$reservation->status] ?? $reservation->status,
                'transaction_id' => $paymentResult['transaction_id'] ?? null
            ], 200);
        } catch (\Exception $e) {
            // 8. مدیریت خطاهای سیستمی  
            DB::rollBack();

            // ثبت لاگ خطا  
            Log::error('Payment Processing Failed', [
                'reservation_id' => $request->reservation_id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return response()->json([
                'ok' => false,
                'message' => 'خطایی در پردازش پرداخت رخ داد، لطفاً دوباره تلاش کنید.',
                'error' => $e->getMessage(), // می‌تونی در نسخه نهایی این خط رو حذف کنی تا پیام فنی نمایش داده نشه
            ], 500);
        }
    }

    public function show($id, Request $request)
    {
        $reservation = TourReservation::where('id', $id)
            ->where('passenger_id',  auth()->guard('passengers_api')->user()->id)
            ->firstOrFail();

        return response()->json(['ok' => true, 'data' => new TourReservationResource($reservation)]);
    }


    public function status($id)
    {
        $user = auth()->guard('passengers_api')->user();

        $reservation = TourReservation::where('id', $id)
            ->where('passenger_id', $user->id)
            ->with(['tour'])
            ->first();

        if (!$reservation) {
            return response()->json(['ok' => false, 'message' => 'رزرو یافت نشد.'], 404);
        }
        $hasInstallmentApproval = \App\Models\InstallmentVerification::query()
            ->where('is_verified', true)
            ->where(function ($q) use ($user) {
                $q->where('passenger_id', $user->id)
                  ->orWhere('national_code', $user->national_code);
            })
            ->exists();
        $response = [
            'ok' => true,
            'status' => $reservation->status,
            'status_label' => TourReservation::STATUSES[$reservation->status] ?? $reservation->status,
            'sent_confirm_date_time' => $reservation->sent_confirm_date_time,
            'sent_confirm_date_time_shamsi' => $reservation->sent_confirm_date_time ? Jalali::fromDateTime($reservation->sent_confirm_date_time)->format('%Y/%m/%d %H:%M') : null,
            'sent_confirm_date_time_timestamp' => $reservation->sent_confirm_date_time?->timestamp,
            'expire_confirm_date_time' => $reservation->expire_confirm_date_time,
            'expire_confirm_date_time_shamsi' => $reservation->expire_confirm_date_time ? Jalali::fromDateTime($reservation->expire_confirm_date_time)->format('%Y/%m/%d %H:%M') : null,
            'expire_confirm_date_time_timestamp' => $reservation->expire_confirm_date_time?->timestamp,
            'seconds_left_to_expire_confirm' => $reservation->expire_confirm_date_time
                ? max(0, now()->diffInSeconds($reservation->expire_confirm_date_time, false))
                : null,
            'tracking_code' => $reservation->tracking_code,
        ];

        switch ($reservation->status) {
            case 'awaiting_payment':
                $tour = $reservation->tour;
                $nights = $tour->nights;

                $pricePerGuest = $tour->base_price ?? 0;

                $response += [
                    'confirm_date_time' => $reservation->confirm_date_time,
                    'confirm_date_time_shamsi' => $reservation->confirm_date_time ? Jalali::fromDateTime($reservation->confirm_date_time)->format('%Y/%m/%d %H:%M') : null,
                    'confirm_date_time_timestamp' => $reservation->confirm_date_time?->timestamp,
                    'has_installment_approval' => $hasInstallmentApproval,

                    'sent_payment_date_time' => $reservation->sent_payment_date_time,
                    'sent_payment_date_time_shamsi' => $reservation->sent_payment_date_time ? Jalali::fromDateTime($reservation->sent_payment_date_time)->format('%Y/%m/%d %H:%M') : null,
                    'sent_payment_date_time_timestamp' => $reservation->sent_payment_date_time?->timestamp,

                    'expire_payment_date_time' => $reservation->expire_payment_date_time,
                    'expire_payment_date_time_shamsi' => $reservation->expire_payment_date_time ? Jalali::fromDateTime($reservation->expire_payment_date_time)->format('%Y/%m/%d %H:%M') : null,
                    'expire_payment_date_time_timestamp' => $reservation->expire_payment_date_time?->timestamp,

                    'seconds_left_to_expire_payment' => $reservation->expire_payment_date_time
                        ? max(0, now()->diffInSeconds($reservation->expire_payment_date_time, false))
                        : null,
                    'departure_at' => $tour->departure_at?->toDateString(),
                    'return_at' => $tour->return_at?->toDateString(),
                    'guests_count' => $reservation->guests_count,
                    'price_per_guest' => $pricePerGuest,
                    'total_price' => $reservation->final_price,
                    'nights' => $nights,
                    'tracking_code' => $reservation->tracking_code,
                    'payment_details' => [
                        'tour_title' => $reservation->tour?->title ?? 'نام مشخص نیست',
                                'price' => $reservation->final_price,
                                'total_price_after_discount' => $reservation->final_price,
                                'profit' => $reservation->profit ?? 0, // اگه فیلدی برای profit داری
                                'payable_amount' => $reservation->final_price,
                    ],
                ];

                break;
                case 'awaiting_installment_approval':
                    $installmentRequest = $reservation->installmentRequest; // باید رابطه در مدل تعریف شده باشه
    
                    $expireTime = optional($installmentRequest->created_at)->addHour(); // یک ساعت برای تایید ادمین
    
                    $response += [
                        'installment_status' => $installmentRequest->status,
                        'installment_status_label' => $installmentRequest->getStatusLabel(),
                        'admin_comment' => $installmentRequest->admin_comment,
                        'expire_approval_time' => $expireTime,
                        'expire_approval_time_shamsi' => $expireTime ? Jalali::fromDateTime($expireTime)->format('%Y/%m/%d %H:%M') : null,
                        'expire_approval_time_timestamp' => $expireTime?->timestamp,
                        'seconds_left_to_approval_expire' => $expireTime ? max(0, now()->diffInSeconds($expireTime, false)) : null,
                        'tracking_code' => $reservation->tracking_code,
    
                    ];
    
                    if ($installmentRequest->status === 'approved') {
                        $response['installment_details'] = [
                            'price' => $installmentRequest->price,
                            'down_payment' => $installmentRequest->down_payment,
                            'installments_count' => $installmentRequest->installments_count,
                            'installments' => $installmentRequest->payments()->get()->map(function ($payment) {
                                return [
                                    'installment_number' => $payment->installment_number,
                                    'amount' => $payment->amount,
                                    'due_date' => $payment->due_date,
                                    'due_date_shamsi' => $payment->due_date ? Jalali::fromDateTime($payment->due_date)->format('%Y/%m/%d') : null,
                                    'is_paid' => $payment->is_paid,
                                    'paid_at' => $payment->paid_at,
                                ];
                            }),
                            'payment_details' => [
                                'tour_title' => $reservation->tour?->title ?? 'نام مشخص نیست',
                                'price' => $reservation->final_price,
                                'total_price_after_discount' => $reservation->final_price,
                                'profit' => $reservation->profit ?? 0, // اگه فیلدی برای profit داری
                                'payable_amount' => $reservation->final_price,
                            ],
                        ];
                    }
                break;

            case 'paid':
                $response += [
                    'payment_date_time' => $reservation->payment_date_time,
                    'payment_date_time_shamsi' => $reservation->payment_date_time ? Jalali::fromDateTime($reservation->payment_date_time)->format('%Y/%m/%d %H:%M') : null,
                    'payment_date_time_timestamp' => $reservation->payment_date_time?->timestamp,
                ];
                break;

            case 'cancelled':
                $response += [
                    'cancel_request_date_time' => $reservation->cancel_request_date_time,
                    'cancel_request_date_time_shamsi' => $reservation->cancel_request_date_time ? Jalali::fromDateTime($reservation->cancel_request_date_time)->format('%Y/%m/%d %H:%M') : null,
                    'cancel_request_date_time_timestamp' => $reservation->cancel_request_date_time?->timestamp,
                    'cancel_return_price' => $reservation->cancel_return_price,
                ];
                break;

            case 'expired':
                $response += [
                    'expire_payment_date_time' => $reservation->expire_payment_date_time,
                    'expire_payment_date_time_shamsi' => $reservation->expire_payment_date_time ? Jalali::fromDateTime($reservation->expire_payment_date_time)->format('%Y/%m/%d %H:%M') : null,
                    'expire_payment_date_time_timestamp' => $reservation->expire_payment_date_time?->timestamp,
                ];
                break;

            case 'rejected':
                $response += [
                    'not_confirm_comment' => $reservation->not_confirm_comment,
                    'not_confirm_comment_reason' => $reservation->notConfirmReason->title ?? null,
                ];
                break;
        }

        return response()->json($response, 200);
    }



    public function cancel($id, Request $request)
    {
        $reservation = TourReservation::where('id', $id)
            ->where('passenger_id', $request->user()->id)
            ->first();

        if (!$reservation) {
            return response()->json(['ok' => false, 'message' => 'رزرو یافت نشد.'], 404);
        }

        if (in_array($reservation->status, ['cancelled', 'completed'])) {
            return response()->json(['ok' => false, 'message' => 'امکان لغو این رزرو وجود ندارد.'], 400);
        }

        $reservation->update([
            'status' => 'cancelled',
            'cancelled_at' => now(),
        ]);

        try {
            \App\Events\ReservationCancelled::dispatch($reservation, null, 'traveler');
        } catch (\Throwable $notificationException) {
            \Illuminate\Support\Facades\Log::error(
                'ReservationCancelled notification dispatch failed',
                [
                    'reservation_id' => $reservation->id,
                    'error' => $notificationException->getMessage(),
                ]
            );
        }

        return response()->json(['ok' => true, 'message' => 'رزرو با موفقیت لغو شد.']);
    }
    public function checkAvailability(Request $request)
    {
        $validated = $request->validate([
            'tour_id' => 'exists:tours,id',
            'guest_count' => 'required|integer|min:1',
            'adults_count' => 'nullable|integer|min:1',
            'babys_count' => 'nullable|integer|min:0',

        ]);
        $tour = null;
        $room = null;

        if (!empty($validated['tour_id'])) {
            $tour = tour::find($validated['tour_id']);
        }

        return response()->json([
            'ok' => true,
            'input' => $validated,
            'tour' => new TourCardResource($tour),
        ]);
    }
    private function processOnlinePayment($reservation, $user, $gateway): array
    {
        return [
            'status' => 'awaiting_payment',
            'payment_url' => route('redirect_to_payment', ['type' => 'tour', 'id' => $reservation->id, 'gateway' => $gateway]),
            'gateway' => $gateway,
        ];
    }
    private function processWalletPayment($reservation, $user)
    {
        if ($user->wallet_amount < $reservation->final_price) {
            throw new \Exception('موجودی کیف پول کافی نیست');
        }

        $before = $user->wallet_amount;
        $user->wallet_amount -= $reservation->final_price;
        $user->save();

        $reservation->update([
            'status' => 'paid',
            'payment_type' => 2,
            'payment_date_time' => now(),
        ]);

        return [
            'status' => 'paid',
            'transaction_id' => uniqid('wallet-'),
            'before_wallet' => $before,
            'after_wallet' => $user->wallet_amount,
        ];
    }
    private function processInstallmentPayment($reservation, $user, $installmentDocs)
    {
        $installmentRequest = InstallmentRequest::create([
            'passenger_id' => $user->id,
            'reservation_id' => $reservation->id,
            'tour_id' => $reservation->tour_id,
            'price' => $reservation->final_price,
            'status' => 'pending_review',
            'info' => json_encode([
                'guests_count' => $reservation->guests_count,
                'start' => optional($reservation->tour)->start_date,
                'end' => optional($reservation->tour)->end_date,
            ]),
        ]);

        foreach ($installmentDocs as $index => $doc) {
            if (isset($doc['type'], $doc['file'])) {
                InstallmentDocument::create([
                    'installment_request_id' => $installmentRequest->id,
                    'type' => $doc['type'],
                    'path' => FileService::moveToPublic($doc['file'], uniqid(), 'InstallmentDocs', $installmentRequest->id),
                ]);
            }
        }

        $reservation->update([
            'payment_type' => 3,
            'status' => 'awaiting_installment_approval',
        ]);

        return [
            'status' => 'awaiting_installment_approval',
            'transaction_id' => uniqid('inst-'),
        ];
    }
    private function recordPaymentTransaction($reservation, $paymentResult)
    {
        if ($reservation->payment_type != 2) {
            return;
        }

        PassengerWalletTransactions::create([
            'reservation_id' => $reservation->id,
            'before_wallet' => $paymentResult['before_wallet'] ?? 0,
            'after_wallet' => $paymentResult['after_wallet'] ?? 0,
            'amount' => $reservation->final_price,
            'type' => 2,
            'section' => 2,
            'passenger_id' => $reservation->passenger_id,
            'description' => 'کسر کیف پول برای رزرو تور',
            'passenger_wallet_transactionable_id' => $reservation->id,
            'passenger_wallet_transactionable_type' => get_class($reservation),
        ]);
    }

    public function payDownPayment(Request $request)
    {
        $user = auth()->guard('passengers_api')->user();

        $validator = Validator::make($request->all(), [
            'reservation_id' => 'required|exists:tour_reservations,id',
            'payment_type' => 'required|in:1,2',
        ]);

        if ($validator->fails()) {
            return response()->json(['ok' => false, 'errors' => $validator->errors()], 422);
        }

        if ($request->payment_type == 2) {
            // پیدا کردن رزرو
            $reservation = TourReservation::findOrFail($request->reservation_id);

            // چک کن رزرو متعلق به کاربر باشه و در وضعیت مناسب برای پرداخت پیش‌پرداخت باشه
            if ($reservation->passenger_id !== $user->id || $reservation->status !== 'awaiting_installment_approval') {
                return response()->json(['ok' => false, 'error' => 'رزرو نامعتبر یا در وضعیت پرداخت پیش‌پرداخت نیست.'], 400);
            }

            // دریافت درخواست اقساط مربوطه
            $installmentRequest = $reservation->installmentRequest;

            if (!$installmentRequest) {
                return response()->json(['ok' => false, 'error' => 'درخواست اقساط برای این رزرو پیدا نشد.'], 404);
            }

            // پیش‌پرداخت فقط پس از تأیید صریح درخواست اقساط توسط مدیریت مجاز است.
            if ($installmentRequest->status !== 'approved') {
                $message = match ($installmentRequest->status) {
                    'pending_review' => 'درخواست اقساط هنوز در حال بررسی مدیریت است و امکان پرداخت پیش‌پرداخت وجود ندارد.',
                    'rejected' => 'درخواست اقساط رد شده است و امکان پرداخت پیش‌پرداخت وجود ندارد.',
                    default => 'درخواست اقساط هنوز تأیید نشده است و امکان پرداخت پیش‌پرداخت وجود ندارد.',
                };

                return response()->json([
                    'ok' => false,
                    'error' => $message,
                    'installment_status' => $installmentRequest->status,
                ], 400);
            }

            $downPayment = $installmentRequest->down_payment;

            if (!$downPayment || $downPayment <= 0) {
                return response()->json(['ok' => false, 'error' => 'مبلغ پیش‌پرداخت تعریف نشده یا صفر است.'], 400);
            }

            // چک کردن موجودی کیف پول
            if ($user->wallet_amount < $downPayment) {
                return response()->json(['ok' => false, 'error' => 'موجودی کیف پول کافی نیست.'], 400);
            }

            // کسر مبلغ از کیف پول
            $before = $user->wallet_amount;
            $user->wallet_amount -= $downPayment;
            $user->save();
            // ثبت تراکنش کیف پول
            PassengerWalletTransactions::create([
                'reservation_id' => $reservation->id,
                'before_wallet' => $before,
                'after_wallet' => $user->wallet_amount,
                'amount' => $downPayment,
                'type' => 2, // نوع تراکنش (کسر از کیف پول)
                'section' => 2,
                'passenger_id' => $user->id,
                'description' => 'پرداخت پیش‌پرداخت اقساط رزرو تور',
                'passenger_wallet_transactionable_id' => $reservation->id,
                'passenger_wallet_transactionable_type' => get_class($reservation),
            ]);

            // بروزرسانی وضعیت رزرو بعد از پرداخت پیش‌پرداخت (مثلا به مرحله بعدی)
            $reservation->update([
                'status' => 'paid',
            ]);

            try {
                \App\Events\ReservationFinalized::dispatch($reservation);
            } catch (\Throwable $notificationException) {
                \Illuminate\Support\Facades\Log::error(
                    'ReservationFinalized notification dispatch failed after tour installment down payment',
                    [
                        'reservation_id' => $reservation->id,
                        'error' => $notificationException->getMessage(),
                    ]
                );
            }


            return response()->json([
                'ok' => true,
                'message' => 'پرداخت پیش‌پرداخت با موفقیت انجام شد.',
                'status_reservation' => $reservation->status,
            ], 200);
        }
    }
}
