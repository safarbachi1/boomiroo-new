<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Resources\AccommodationMiniResource;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use App\Models\Accommodation;
use App\Models\AccommodationReservation;
use App\Models\AccommodationReservationGuest;
use App\Http\Resources\AccommodationReservationResource;
use App\Http\Services\FileService;
use App\Models\Discount;
use App\Models\InstallmentDocument;
use App\Models\InstallmentRequest;
use App\Models\PassengerWalletTransactions;
use App\Models\PricingCalendar;
use App\Models\Room;
use App\Services\PriceCalculator;
use Ariaieboy\Jalali\Jalali;
use Carbon\Carbon;
use Illuminate\Support\Str;
use Kavenegar\Laravel\Facade as Kavenegar;


class AccommodationReservationController extends Controller
{
    public function index(Request $request)
    {
        $perPage = $request->input('per_page', 5);
        $reservations = $request->user()->accommodationReservations()->latest()->paginate($perPage);
        return AccommodationReservationResource::collection($reservations);
    }
    public function storeInfo(Request $request)
    {
        $user = auth()->guard('passengers_api')->user();
    
        $validator = Validator::make($request->all(), [
            'accommodation_id' => 'required|exists:accommodations,id',
            'room_id' => 'nullable|exists:rooms,id',
            'checkin' => 'required|date',
            'checkout' => 'required|date|after:checkin',
            'guests' => 'required|array|min:1',
            'guests.*.full_name' => 'required|string',
            'guests.*.national_code' => 'required|string',
            'guests.*.gender' => 'required|in:0,1,',
            'guests.*.birth_date' => 'required|date',
        ]);
    
        if ($validator->fails()) {
            return response()->json(['ok' => false, 'errors' => $validator->errors()], 422);
        }
    
        $checkinDate = Carbon::parse($request->checkin);
        $checkoutDate = Carbon::parse($request->checkout);
    
        $guestsCount = count($request->guests);
    
        $roomId = $request->room_id ?? null;
        $accommodationId = $request->accommodation_id ?? null;
    
        $calculator = new PriceCalculator();
        $priceData = $calculator->calculate($roomId, $accommodationId, $checkinDate, $checkoutDate, $guestsCount);
    
        $now = now();
        $sentConfirm = $priceData['accommodation']->requires_approval ? $now : null;
        $expireConfirm = $priceData['accommodation']->requires_approval ? $now->copy()->addHour() : null;
        $tracking_code = 'Boomiro-ACC-' . str_pad(rand(0, pow(10, 13) - 1), 13, '0', STR_PAD_LEFT);
        $status = $priceData['accommodation']->requires_approval ? 'awaiting_host' : 'awaiting_payment';
        $overlapReservations = AccommodationReservation::where('accommodation_id', $accommodationId)
            ->when($roomId, fn($q) => $q->where('room_id', $roomId))
            ->whereIn('status', ['awaiting_host', 'awaiting_payment', 'paid'])
            ->where(function ($query) use ($checkinDate, $checkoutDate) {
                $query->whereBetween('checkin', [$checkinDate, $checkoutDate->copy()->subDay()])
                      ->orWhereBetween('checkout', [$checkinDate->copy()->addDay(), $checkoutDate])
                      ->orWhere(function ($q) use ($checkinDate, $checkoutDate) {
                          $q->where('checkin', '<=', $checkinDate)->where('checkout', '>=', $checkoutDate);
                      });
            })
            ->exists();
        
        if ($overlapReservations) {
            return response()->json([
                'ok' => false,
                'message' => 'در بازه‌ی انتخابی شما، رزرو دیگری برای این اقامتگاه یا اتاق فعال است.',
            ], 409);
        }
        $reservation = AccommodationReservation::create([
            'passenger_id' => $user->id,
            'accommodation_id' => $priceData['accommodation']->id,
            'room_id' => $roomId,
            'checkin' => $checkinDate->toDateString(),
            'checkout' => $checkoutDate->toDateString(),
            'guests_count' => $guestsCount,
            'is_instant' => !$priceData['accommodation']->requires_approval,
            'status' => $status,
            'payment_type' => null,
            'final_price' => $priceData['total_price'],
            'tracking_code' => $tracking_code,
            'sent_confirm_date_time' => $sentConfirm,
            'expire_confirm_date_time' => $expireConfirm,
        ]);
    
        foreach ($request->guests as $guest) {
            $reservation->guests()->create($guest);
        }
    
        // try {
        //     $sender = "2000100030050";
        //     $receptor = $user->mobile;
    
        //     if ($priceData['accommodation']->requires_approval) {
        //         $message = "رزرو شما در انتظار تایید میزبان است. کد پیگیری: {$tracking_code}. نتیجه تایید به زودی به شما اطلاع داده خواهد شد. بومیرو";
        //     } else {
        //         $message = "کاربر گرامی {$user->name}، اطلاعات رزرو شما با موفقیت ثبت شد. لطفاً جهت تکمیل پرداخت به مرحله بعد بروید. کد پیگیری: {$tracking_code} - بومیرو";
        //     }
    
        //     Kavenegar::Send($sender, $receptor, $message);
        // } catch (\Kavenegar\Exceptions\ApiException | \Kavenegar\Exceptions\HttpException $e) {
        //     // لاگ خطا
        // }
        
        \App\Events\ReservationCreated::dispatch($reservation);
        
        $hasInstallmentApproval = \App\Models\InstallmentVerification::query()
        ->where('is_verified', true)
        ->where(function ($q) use ($user) {
            $q->where('passenger_id', $user->id)
              ->orWhere('national_code', $user->national_code);
        })
        ->exists();
        return response()->json([
            'ok' => true,
            'message' => $priceData['accommodation']->requires_approval
                ? 'رزرو ثبت شد و منتظر تایید میزبان است.'
                : 'رزرو ثبت شد، لطفاً پرداخت را انجام دهید.',
            'reservation_id' => $reservation->id,
            'tracking_code' => $tracking_code,
            'has_installment_approval' => $hasInstallmentApproval,
            'payment_details' => [
                'accommodation_name' => $roomId
                    ? optional($priceData['accommodation'])->name ?? $priceData['accommodation']->name
                    : $priceData['accommodation']->name,
                'price_per_night' => $priceData['total_price'] > 0 ? intval($priceData['total_price'] / $checkinDate->diffInDays($checkoutDate)) : 0,
                'nights_price' => $priceData['nights'] ?? null,
                'price' => $priceData['total_price'],
                'total_price_after_discount' => $priceData['total_price'],
                'profit' => $priceData['profit'] ?? 0,
                'payable_amount' => $priceData['total_price'],
            ],
        ], 201);

    }
    public function handlePayment(Request $request)
    {
        $user = auth()->guard('passengers_api')->user();

            $validator = Validator::make($request->all(), [
                'reservation_id' => 'required|exists:accommodation_reservations,id',
                'payment_type' => 'required|in:1,2,3',
                'gateway' => 'nullable|string|in:mellat,sadad,sep',
            ]);
        if ($validator->fails()) {
            return response()->json(['ok' => false, 'errors' => $validator->errors()], 422);
        }

        $reservation = AccommodationReservation::findOrFail($request->reservation_id);

        if ($reservation->passenger_id !== $user->id || $reservation->status !== 'awaiting_payment') {
            return response()->json(['ok' => false, 'error' => 'رزرو نامعتبر یا قبلاً پرداخت شده است.'], 400);
        }

        $reservation->update(['payment_type' => $request->payment_type]);

        // اقساطی
        if ($request->payment_type == 3) {
            $installmentRequest = InstallmentRequest::create([
                'passenger_id' => $user->id,
                'reservation_id' => $reservation->id,
                'accommodation_id' => $reservation->accommodation_id,
                'price' => $reservation->final_price,
                'status' => 'pending_review',
                'info' => json_encode([
                    'checkin' => $reservation->checkin,
                    'checkout' => $reservation->checkout,
                    'guests_count' => $reservation->guests_count,
                ]),
            ]);
            $reservation->update([
                'payment_type' => $request->payment_type,
                'status' => 'awaiting_installment_approval',
            ]);

            try {
                \App\Events\InstallmentRequestSubmitted::dispatch(
                    $installmentRequest,
                    $reservation
                );
            } catch (\Throwable $notificationException) {
                \Illuminate\Support\Facades\Log::error(
                    'InstallmentRequestSubmitted notification dispatch failed',
                    [
                        'installment_request_id' => $installmentRequest->id,
                        'reservation_id' => $reservation->id,
                        'error' => $notificationException->getMessage(),
                    ]
                );
            }


            return response()->json([
                'ok' => true,
                'message' => 'درخواست اقساطی با موفقیت ثبت شد و در انتظار بررسی است.',
                'status_reservation' => 'awaiting_installment_approval',
                'status_reservation_label' => 'در انتظار تایید اقساط توسط ادمین',

            ], 202);
        }

        // کیف پول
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
                'section' => 1,
                'passenger_id' => $user->id,
                'description' => 'کسر کیف پول برای رزرو اقامتگاه',
                'passenger_wallet_transactionable_id' => $reservation->id,
                'passenger_wallet_transactionable_type' => get_class($reservation),
            ]);
            
            \App\Events\ReservationFinalized::dispatch($reservation);

            return response()->json([
                'ok' => true,
                'message' => 'پرداخت با موفقیت انجام شد.',
                'status_reservation' => $reservation->status,
                'status_reservation_label' => AccommodationReservation::STATUSES[$reservation->status] ?? $reservation->status,
            ], 200);
        }

        // درگاه پرداخت آنلاین
        if ($request->payment_type == 1) {
            return response()->json([
                'ok' => true,
                'payment_url' => route('redirect_to_payment', ['type' => 'accommodation', 'id' => $reservation->id,'gateway' =>$request->gateway ?? 'mellat']),
                'gateway' => $request->gateway ?? 'mellat',
                'status_reservation' => $reservation->status,
                'status_reservation_label' => AccommodationReservation::STATUSES[$reservation->status] ?? $reservation->status,
            ], 200);
        }

        return response()->json(['ok' => false, 'error' => 'نوع پرداخت نامعتبر است.'], 400);
    }

     public function show($id, Request $request)
    {
        $reservation = AccommodationReservation::where('id', $id)
            ->where('passenger_id',  auth()->guard('passengers_api')->user()->id)
            ->firstOrFail();

        return response()->json(['ok' => true, 'data' => new AccommodationReservationResource($reservation)]);
    }


    public function status($id)
    {
        $user = auth()->guard('passengers_api')->user();

        $reservation = AccommodationReservation::where('id', $id)
            ->where('passenger_id', $user->id)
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
            'status_label' => AccommodationReservation::STATUSES[$reservation->status] ?? $reservation->status,
        ];
        $nights = $reservation->checkin && $reservation->checkout
                ? Carbon::parse($reservation->checkin)->diffInDays(Carbon::parse($reservation->checkout))
                : 1;
        
        $pricePerNight = $reservation->final_price > 0 && $nights > 0
                ? intval($reservation->final_price / $nights)
                : 0;
        switch ($reservation->status) {
                case 'awaiting_host':
                $response += [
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
                break;

           case 'awaiting_payment':
           
        
            $response += [
                'confirm_date_time' => $reservation->confirm_date_time,
                'confirm_date_time_shamsi' => $reservation->confirm_date_time ? Jalali::fromDateTime($reservation->confirm_date_time)->format('%Y/%m/%d %H:%M') : null,
                'confirm_date_time_timestamp' => $reservation->confirm_date_time?->timestamp,
        
                'sent_payment_date_time' => $reservation->sent_payment_date_time,
                'sent_payment_date_time_shamsi' => $reservation->sent_payment_date_time ? Jalali::fromDateTime($reservation->sent_payment_date_time)->format('%Y/%m/%d %H:%M') : null,
                'sent_payment_date_time_timestamp' => $reservation->sent_payment_date_time?->timestamp,
        
                'expire_payment_date_time' => $reservation->expire_payment_date_time,
                'expire_payment_date_time_shamsi' => $reservation->expire_payment_date_time ? Jalali::fromDateTime($reservation->expire_payment_date_time)->format('%Y/%m/%d %H:%M') : null,
                'expire_payment_date_time_timestamp' => $reservation->expire_payment_date_time?->timestamp,
        
                'seconds_left_to_expire_payment' => $reservation->expire_payment_date_time
                    ? max(0, now()->diffInSeconds($reservation->expire_payment_date_time, false))
                    : null,
                'has_installment_approval' => $hasInstallmentApproval,
                'tracking_code' => $reservation->tracking_code,
                'payment_details' => [
                    'accommodation_name' => $reservation->accommodation?->name ?? 'نام مشخص نیست',
                    'room_name' => $reservation->room?->name,
                    'price_per_night' => $pricePerNight,
                    'nights_count' => $nights,
                    'price' => $reservation->final_price,
                    'total_price_after_discount' => $reservation->final_price,
                    'profit' => $reservation->profit ?? 0, // اگه فیلدی برای profit داری
                    'payable_amount' => $reservation->final_price,
                ],
            ];
            break;

                

            case 'paid':
                $response += [
                    'payment_date_time' => $reservation->payment_date_time,
                    'payment_date_time_shamsi' => $reservation->payment_date_time ? Jalali::fromDateTime($reservation->payment_date_time)->format('%Y/%m/%d %H:%M') : null,
                    'payment_date_time_timestamp' => $reservation->payment_date_time?->timestamp,
                    'tracking_code' => $reservation->tracking_code,
                ];
                break;

            case 'rejected':
                $response += [
                    'not_confirm_comment' => $reservation->not_confirm_comment,
                    'not_confirm_comment_reason' => $reservation->notConfirmReason->title ?? null,
                ];
                break;

            case 'expired':
                $response += [
                    'expire_payment_date_time' => $reservation->expire_payment_date_time,
                    'expire_payment_date_time_shamsi' => $reservation->expire_payment_date_time ? Jalali::fromDateTime($reservation->expire_payment_date_time)->format('%Y/%m/%d %H:%M') : null,
                    'expire_payment_date_time_timestamp' => $reservation->expire_payment_date_time?->timestamp,
                    'tracking_code' => $reservation->tracking_code,
                ];
                break;

            case 'cancelled':
                $response += [
                    'cancel_request_date_time' => $reservation->cancel_request_date_time,
                    'cancel_request_date_time_shamsi' => $reservation->cancel_request_date_time ? Jalali::fromDateTime($reservation->cancel_request_date_time)->format('%Y/%m/%d %H:%M') : null,
                    'cancel_request_date_time_timestamp' => $reservation->cancel_request_date_time?->timestamp,
                    'cancel_return_price' => $reservation->cancel_return_price,
                    'tracking_code' => $reservation->tracking_code,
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
                    $response['payment_details'] = [
                        'accommodation_name' => $reservation->accommodation?->name ?? 'نام مشخص نیست',
                        'room_name' => $reservation->room?->name,
                        'price_per_night' => $pricePerNight,
                        'nights_count' => $nights,
                        'price' => $reservation->final_price,
                        'total_price_after_discount' => $reservation->final_price,
                        'profit' => $reservation->profit ?? 0, // اگه فیلدی برای profit داری
                        'payable_amount' => $reservation->final_price,
                    ];
                
                    $response['installment_details'] = [
                        'down_payment' => $installmentRequest->down_payment,
                        'installments_count' => $installmentRequest->installments_count,
                        'tracking_code' => $reservation->tracking_code,
                        'installments' => $installmentRequest->payments()->get()->map(function ($payment) {
                            return [
                                'installment_number' => $payment->installment_number,
                                'amount' => $payment->amount,
                                'due_date' => $payment->due_date,
                                'due_date_shamsi' => $payment->due_date
                                    ? Jalali::fromDateTime($payment->due_date)->format('%Y/%m/%d')
                                    : null,
                                'is_paid' => $payment->is_paid,
                                'paid_at' => $payment->paid_at,
                            ];
                        }),
                    ];
                }

                break;
        }
        return response()->json($response, 200);
    }


    public function cancel($id, Request $request)
    {
        $reservation = AccommodationReservation::where('id', $id)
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
            'room_id' => 'nullable|exists:rooms,id',
            'accommodation_id' => 'exists:accommodations,id',
            'checkin' => 'required',
            'checkout' => 'required',
            'guest_count' => 'required|integer|min:1',
            'adults_count' => 'nullable|integer|min:1',
            'babys_count' => 'nullable|integer|min:0',

        ]);
        $accommodation = null;
        $room = null;

        if (!empty($validated['accommodation_id'])) {
            $accommodation = Accommodation::find($validated['accommodation_id']);
        }
        if (!empty($validated['room_id'])) {
            $room = Room::find($validated['room_id']);
        }

        $checkin = PricingCalendarController::convertPersianDateToGregorian($validated['checkin']);
        $checkout = PricingCalendarController::convertPersianDateToGregorian($validated['checkout']);
        $days = $checkin->diffInDays($checkout);

        $accommodation->setRelation('room', $room);
        return response()->json([
            'ok' => true,
            'input' => $validated,
            'stays_count' => $days,
            'accommodation' => new AccommodationMiniResource($accommodation),
        ]);
    }
    public function payDownPayment(Request $request)
    {
        $user = auth()->guard('passengers_api')->user();

        $validator = Validator::make($request->all(), [
            'reservation_id' => 'required|exists:accommodation_reservations,id',
            'payment_type' => 'required|in:1,2',

        ]);

        if ($validator->fails()) {
            return response()->json(['ok' => false, 'errors' => $validator->errors()], 422);
        }
        if ($request->payment_type == 2) {

            // پیدا کردن رزرو
            $reservation = AccommodationReservation::findOrFail($request->reservation_id);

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
                return response()->json(['ok' => false, 'error' => ['موجودی کیف پول کافی نیست']], 400);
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
                'section' => 1,
                'passenger_id' => $user->id,
                'description' => 'پرداخت پیش‌پرداخت اقساط رزرو اقامتگاه',
                'passenger_wallet_transactionable_id' => $reservation->id,
                'passenger_wallet_transactionable_type' => get_class($reservation),
            ]);

            // بروزرسانی وضعیت رزرو بعد از پرداخت پیش‌پرداخت (مثلا به مرحله بعدی)
            $reservation->update([
                'status' => 'paid',
            ]);
            
            \App\Events\ReservationFinalized::dispatch($reservation);

            return response()->json([
                'ok' => true,
                'message' => 'پرداخت پیش‌پرداخت با موفقیت انجام شد.',
                'status_reservation' => $reservation->status,
                'tracking_code' => $reservation->tracking_code,
            ], 200);
        }
    }

}
