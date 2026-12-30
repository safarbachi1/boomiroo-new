<?php

namespace App\Http\Controllers\API;

use App\Models\Accommodation;
use App\Models\Discount;
use App\Services\PriceCalculator;
use Carbon\Carbon;
use Illuminate\Http\Request;

class InvoiceController extends PricingCalendarController
{
    // public function calculate(Request $request)
    // {
    //     $ruleLabels = [
    //         'party_music_rule' => 'برگزاری مهمانی و پخش موزیک',
    //         'smoking_rule' => 'استعمال دخانیات',
    //         'home_responsibility_rule' => 'همراه داشتن حیوان خانگی',
    //     ];

    //     $ruleValues = [
    //         'forbidden' => 'ممنوع است',
    //         'allowed' => 'مجاز است',
    //     ];

    //     $CancelPolicy = [
    //         'mild' => 'سیاست سهل‌گیرانه در صورتی که رزرو حداقل ۲۴ ساعت قبل از تاریخ ورود لغو گردد، هزینه‌ای دریافت نمی‌شود. در صورت لغو کمتر از ۲۴ ساعت مانده به ورود، اجاره شب اول پرداخت می‌شود.',
    //         'moderate' => 'سیاست متعادل  در صورتی که رزرو حداقل ۳ روز کامل قبل از تاریخ ورود لغو گردد، هزینه‌ای دریافت نمی‌شود. در صورت لغو کمتر از ۳ روز مانده به ورود، اجاره شب اول پرداخت می‌شود. ',
    //         'strict' => 'سیاست سخت‌گیرانه  در صورتی که رزرو حداقل ۵ روز قبل از تاریخ ورود لغو گردد، ۱۰٪ صورتحساب به میزبان پرداخت می‌شود. در صورت لغو کمتر از ۵ روز مانده به ورود، اجاره شب اول + ۵۰٪ از شب‌های باقی‌مانده به میزبان پرداخت می‌شود.',
    //     ];

    //     $request->validate([
    //         'room_id' => 'exists:rooms,id',
    //         'accommodation_id' => 'exists:accommodations,id',
    //         'guests' => 'required|integer|min:1',
    //         'checkin' => 'required',
    //         'checkout' => 'required',
    //     ]);

    //     $checkin = $this->convertPersianDateToGregorian($request->checkin);
    //     $checkout = $this->convertPersianDateToGregorian($request->checkout);
    //     $guestsCount = $request->guests;

    //     $roomId = $request->room_id ?? null;
    //     $accommodationId = $request->accommodation_id ?? null;

    //     $calculator = new PriceCalculator();
    //     $priceData = $calculator->calculate($roomId, $accommodationId, $checkin, $checkout, $guestsCount);

    //     $accommodation = $priceData['accommodation'];

    //     // آماده‌سازی قوانین متنی برای نمایش
    //     $rulesText = $accommodation->rules->map(function ($rule) use ($ruleLabels, $ruleValues) {
    //         $label = $ruleLabels[$rule->rule_key] ?? $rule->rule_key;
    //         $value = $ruleValues[$rule->value] ?? $rule->value;
    //         return "{$label} {$value}";
    //     })->implode('. ') . '.';

    //     // تشخیص روزهای پیک (مثلا فرض کن تابع isPeakDay در PriceCalculator است، اگر نیست باید مشابهش را بسازی)
    //     $peak_dates = [];
    //     foreach ($priceData['nights'] as $night) {
    //         $date = Carbon::parse($night['date']);
    //         if (method_exists($calculator, 'isPeakDay') && $calculator->isPeakDay($date)) {
    //             $peak_dates[] = $night['date'];
    //         }
    //     }

    //     return response()->json([
    //         'checkin' => $checkin->toDateString(),
    //         'checkout' => $checkout->toDateString(),
    //         'guests' => [
    //             'total' => $guestsCount,
    //             'extra' => max(0, $guestsCount - ($accommodation->standard_capacity ?? 1)),
    //         ],
    //         'babys_count' => $request->babys_count,
    //         'adults_count' => $request->adults_count,
    //         'stays_count' => $checkin->diffInDays($checkout),
    //         'bill' => [

    //             'amount' => $priceData['total_price'],
    //             'average' => $priceData['total_price'] > 0 ? intval($priceData['total_price'] / $checkin->diffInDays($checkout)) : 0,
    //             'sum' => $priceData['total_price'] + $priceData['discount_amount'],
    //             'total' => $priceData['total_price'],
    //             'payable' => $priceData['total_price'],
    //             'pay_bank' => $priceData['total_price'],
    //             'discounts' => $priceData['discount_amount'] > 0 ? [[
    //                 'type' => 'discount',
    //                 'amount' => $priceData['discount_amount'],
    //                 'description' => 'تخفیف فعال',
    //             ]] : [],
    //             'nights' => $priceData['nights'],
    //             'cancellation_policy' => $CancelPolicy[$accommodation->cancel_policy] ?? $accommodation->cancel_policy,
    //             'boombaan' => $accommodation->boombaan ? [
    //                 'id' => $accommodation->boombaan->id ?? null,
    //                 'full_name' => $accommodation->boombaan->full_name ?? null,
    //                 'avatar' => $accommodation->boombaan->avatar ? asset('storage/' . $accommodation->boombaan->avatar) : '',
    //             ] : null,
    //             'rules' => $accommodation->rules->map(function ($rule) use ($ruleLabels, $ruleValues) {
    //                 $label = $ruleLabels[$rule->rule_key] ?? $rule->rule_key;
    //                 $value = $ruleValues[$rule->value] ?? $rule->value;
    //                 return "{$label} {$value}.";
    //             })->values(),
    //             'rules_text' => $rulesText,
    //             'host_discount' => 0,
    //             'manual_pay' => 0,
    //             'prepay' => 0,
    //             'site_discount' => 0,
    //         ],
    //         'is_peak' => count($peak_dates) > 0,
    //         'peak_dates' => $peak_dates,
    //         'peak_start' => $peak_dates[0] ?? null,
    //         'is_instant' => !$accommodation->requires_approval,
    //         'is_nowruz' => false,
    //     ]);
    // }
    public function calculate(Request $request)
    {
        $ruleLabels = [
            'party_music_rule' => 'برگزاری مهمانی و پخش موزیک',
            'smoking_rule' => 'استعمال دخانیات',
            'home_responsibility_rule' => 'همراه داشتن حیوان خانگی',
        ];

        $ruleValues = [
            'forbidden' => 'ممنوع است',
            'allowed' => 'مجاز است',
        ];

        $CancelPolicy = [
            'mild' => 'سیاست سهل‌گیرانه در صورتی که رزرو حداقل ۲۴ ساعت قبل از تاریخ ورود لغو گردد، هزینه‌ای دریافت نمی‌شود. در صورت لغو کمتر از ۲۴ ساعت مانده به ورود، اجاره شب اول پرداخت می‌شود.',
            'moderate' => 'سیاست متعادل  در صورتی که رزرو حداقل ۳ روز کامل قبل از تاریخ ورود لغو گردد، هزینه‌ای دریافت نمی‌شود. در صورت لغو کمتر از ۳ روز مانده به ورود، اجاره شب اول پرداخت می‌شود. ',
            'strict' => 'سیاست سخت‌گیرانه  در صورتی که رزرو حداقل ۵ روز قبل از تاریخ ورود لغو گردد، ۱۰٪ صورتحساب به میزبان پرداخت می‌شود. در صورت لغو کمتر از ۵ روز مانده به ورود، اجاره شب اول + ۵۰٪ از شب‌های باقی‌مانده به میزبان پرداخت می‌شود.',
        ];
        $request->validate([
            'room_id' => 'nullable|exists:rooms,id',
            'accommodation_id' => 'exists:accommodations,id',
            'guests' => 'required|integer|min:1',
            'checkin' => 'required',
            'checkout' => 'required',
            'discount_code' => 'nullable|string',
        ]);

        $checkin = $this->convertPersianDateToGregorian($request->checkin);
        $checkout = $this->convertPersianDateToGregorian($request->checkout);
        $guestsCount = $request->guests;

        $roomId = $request->room_id;
        $accommodationId = $request->accommodation_id;
        $discountCode = $request->discount_code;

        $calculator = new PriceCalculator;
        $priceData = $calculator->calculate($roomId, $accommodationId, $checkin, $checkout, $guestsCount);

        $isRoom = $roomId !== null;
        $entity = $priceData['entity'];
        $accommodation = $priceData['accommodation'];
        $rulesText = $accommodation->rules->map(function ($rule) use ($ruleLabels, $ruleValues) {
            $label = $ruleLabels[$rule->rule_key] ?? $rule->rule_key;
            $value = $ruleValues[$rule->value] ?? $rule->value;

            return "{$label} {$value}";
        })->implode('. ').'.';
        $baseCapacity = $isRoom
            ? ($entity->min_capacity ?? 1)
            : ($accommodation->standard_capacity ?? 1);

        $extraPersonPrice = $isRoom ? ($entity->extra_person_price ?? 0) : 0;

        $extraGuests = max(0, $guestsCount - $baseCapacity);
        $extraGuestsTotal = $extraGuests * $extraPersonPrice * count($priceData['nights']);

        $baseSum = array_sum(array_column($priceData['nights'], 'price'));

        $hostDiscountAmount = $priceData['discount_amount'] ?? 0;
        $discountRuleAmount = $priceData['discount_rule_amount'] ?? 0;
        $totalBaseWithExtra = $baseSum + $extraGuestsTotal;
        $beforeCodeDiscount = $totalBaseWithExtra - $hostDiscountAmount - $discountRuleAmount;

        $codeDiscountAmount = 0;
        if ($discountCode) {
            $codeDiscount = Discount::where('code', $discountCode)
                ->where('type', 'code')
                ->where('start_at', '<=', now())
                ->where('end_at', '>=', now())
                ->where(function ($q) use ($accommodation) {
                    $q->where('accommodation_id', $accommodation->id)
                        ->orWhere('applies_to', 'all_accommodations');
                })
                ->first();

            if (! $codeDiscount) {
                return response()->json([
                    'message' => 'کد تخفیف نامعتبر می‌باشد.',
                    'errors' => [
                        'discount_code' => ['کد تخفیف وارد شده معتبر نیست یا منقضی شده است.'],
                    ],
                ], 422);
            }

            if ($codeDiscount->percent) {
                $codeDiscountAmount = intval($beforeCodeDiscount * $codeDiscount->percent / 100);
            } elseif ($codeDiscount->amount) {
                $codeDiscountAmount = intval($codeDiscount->amount);
            }
        }

        $totalPayable = $beforeCodeDiscount - $codeDiscountAmount;

        // تعداد شب‌ها
        $staysCount = $checkin->diffInDays($checkout);

        return response()->json([
            'checkin' => $checkin->toDateString(),
            'checkout' => $checkout->toDateString(),
            'guests' => [
                'total' => $guestsCount,
                'extra' => $extraGuests,
            ],
            'babys_count' => $request->babys_count,
            'adults_count' => $request->adults_count,
            'stays_count' => $staysCount,
            'is_peak' => false,
            'is_nowruz' => false,
            'has_idcode' => false,
            'bill' => [
                'nights' => $priceData['nights'],
                'average' => $staysCount > 0 ? intval($totalPayable / $staysCount) : 0,
                'sum' => $totalBaseWithExtra,
                'extra' => $extraGuestsTotal,
                'total' => $totalPayable,
                'payable' => $totalPayable,
                'pay_bank' => $totalPayable,

                'host_discount' => $hostDiscountAmount,
                'discount_rule' => $discountRuleAmount,
                'site_discount' => 0,
                'code_discount' => $codeDiscountAmount,
                'amount' => $totalPayable,
                'cancellation_policy' => $CancelPolicy[$accommodation->cancel_policy] ?? $accommodation->cancel_policy,
                'boombaan' => $accommodation->boombaan ? [
                    'id' => $accommodation->boombaan->id ?? null,
                    'full_name' => $accommodation->boombaan->full_name ?? null,
                    'avatar' => $accommodation->boombaan->avatar ? asset('storage/'.$accommodation->boombaan->avatar) : '',
                ] : null,
                'rules' => $accommodation->rules->map(function ($rule) use ($ruleLabels, $ruleValues) {
                    $label = $ruleLabels[$rule->rule_key] ?? $rule->rule_key;
                    $value = $ruleValues[$rule->value] ?? $rule->value;

                    return "{$label} {$value}.";
                })->values(),
                'rules_text' => $rulesText,
                'discounts' => array_values(array_filter([
                    $hostDiscountAmount > 0 ? [
                        'type' => 'host',
                        'amount' => $hostDiscountAmount,
                        'description' => 'تخفیف میزبان',
                    ] : null,
                    $discountRuleAmount > 0 ? [
                        'type' => 'discount_rule',
                        'amount' => $discountRuleAmount,
                        'description' => 'تخفیف بر اساس تعداد شب',
                    ] : null,
                    $codeDiscountAmount > 0 ? [
                        'type' => 'code',
                        'amount' => $codeDiscountAmount,
                        'description' => "کد تخفیف {$discountCode}",
                    ] : null,
                ])),
            ],
        ]);
    }
}
