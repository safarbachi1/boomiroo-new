<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;
use App\Enums\AccommodationEnums;
use App\Models\Discount;



class AccommodationResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return array|\Illuminate\Contracts\Support\Arrayable|\JsonSerializable
     */
     // متد داخلی: دریافت تخفیف فعال
    private function getActiveDiscount($price)
    {
        if (!$price) return [0, null];
    
        $discount = Discount::where(function ($q) {
                $q->where('accommodation_id', $this->id)
                  ->orWhere('applies_to', 'all_accommodations');
            })
            ->where('plan_type', 'accommodation')
            ->where('type', '!=', 'code')
            ->where('start_at', '<=', now())
            ->where('end_at', '>=', now())
            ->first();
    
        $amount = 0;
        $valueText = null;
    
        if ($discount) {
            if ($discount->percent) {
                $amount = intval($price * $discount->percent / 100);
                $valueText = $discount->percent . '٪ تخفیف';
            } elseif ($discount->amount) {
                $amount = intval($discount->amount);
                $valueText = number_format($discount->amount) . ' تومان تخفیف';
            } else {
                $valueText = 'تخفیف ویژه';
            }
        }
    
        return [$amount, $valueText];
    }

    public function toArray($request)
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
        $priceRecord = $this->type === 'ecolodge'
            ? optional($this->rooms()->first()?->pricingCalendars()->orderBy('specific_date_price')->first())
            : optional($this->pricingCalendars()->orderBy('specific_date_price')->first());
        
        $price = $priceRecord->weekday_price ?? null;
        $CancelPolicy = [
            'mild' => 'سیاست سهل‌گیرانه در صورتی که رزرو حداقل ۲۴ ساعت قبل از تاریخ ورود لغو گردد، هزینه‌ای دریافت نمی‌شود. در صورت لغو کمتر از ۲۴ ساعت مانده به ورود، اجاره شب اول پرداخت می‌شود.',
            'moderate' => 'سیاست متعادل  در صورتی که رزرو حداقل ۳ روز کامل قبل از تاریخ ورود لغو گردد، هزینه‌ای دریافت نمی‌شود. در صورت لغو کمتر از ۳ روز مانده به ورود، اجاره شب اول پرداخت می‌شود. ',
            'strict' => 'سیاست سخت‌گیرانه  در صورتی که رزرو حداقل ۵ روز قبل از تاریخ ورود لغو گردد، ۱۰٪ صورتحساب به میزبان پرداخت می‌شود. در صورت لغو کمتر از ۵ روز مانده به ورود، اجاره شب اول + ۵۰٪ از شب‌های باقی‌مانده به میزبان پرداخت می‌شود.',
        ];
        // محاسبه تخفیف
        [$discountAmount, $discountText] = $this->getActiveDiscount($price);
        
        // خروجی تخفیف‌های فعال برای لیست
        $discountsList = $this->discounts
        ->filter(function ($discount) {
            $now = now();
            return $discount->start_at <= $now && $discount->end_at >= $now;
        })
        ->map(function ($discount) {
            if ($discount->type === 'percent') {
                $value = $discount->percent . '٪ تخفیف';
            } elseif ($discount->type === 'amount') {
                $value = number_format($discount->amount) . ' تومان تخفیف';
            } else {
                $value = 'تخفیف ویژه';
            }
    
            return [
                'type' => $discount->type,
                'value' => $value,
                'start_at' => $discount->start_at,
                'end_at' => $discount->end_at,
            ];
        })->values(); 
        $statusSteps = [
            'draft' => 'پیش‌نویس',
            'pending_approval' => 'در انتظار تایید',
            'published' => 'تایید شده',
            'rejected' => 'رد شده',
        ];


        return [
            'id' => $this->id,
            'name' => $this->name,
            'description' => $this->description,
            'type' => $this->type,
            'type_fa' => AccommodationEnums::TYPE[$this->type] ?? $this->type,
            'space_type' => $this->space_type,
            'space_type_fa' => AccommodationEnums::SpaceType[$this->space_type] ?? $this->space_type,
            'area_type' => $this->area_type,
            'area_type_fa' => AccommodationEnums::AreaType[$this->area_type] ?? $this->area_type,
            'standard_capacity' => $this->standard_capacity,
            'max_capacity' => $this->max_capacity,
            'area' => $this->area,
            'land_area' => $this->land_area,
            'address' => implode(' - ', array_filter([
                optional($this->province)->name,
                optional($this->city)->name,
                optional($this->village)->name,
            ])),
            'latitude' => $this->latitude,
            'longitude' => $this->longitude,
            'cancellation_policy' => $CancelPolicy[$this->cancel_policy] ?? $this->cancel_policy,
            'check_in_time' => $this->check_in_time ? \Carbon\Carbon::createFromFormat('H:i:s', $this->check_in_time)->format('H:i') : null,
            'check_out_time' => $this->check_out_time ? \Carbon\Carbon::createFromFormat('H:i:s', $this->check_out_time)->format('H:i') : null,
            'parking_count' => $this->parking_count,
            'requires_approval' => (bool) $this->requires_approval,
            'province' => $this->when($this->province, [
                'id' => $this->province->id ?? null,
                'name' => $this->province->name ?? null,
            ]),
            'city' => $this->when($this->city, [
                'id' => $this->city->id ?? null,
                'name' => $this->city->name ?? null,
            ]),
            'boombaan' => $this->when($this->boombaan, function () {
                return [
                    'id' => $this->boombaan->id ?? null,
                    'full_name' => $this->boombaan->full_name ?? null,
                    'mobile' => $this->boombaan->mobile ?? null,
                    'biography' => $this->boombaan->biography ?? null,
                    'avatar' => $this->boombaan && $this->boombaan->avatar
                        ? asset('storage/' . $this->boombaan->avatar)
                        : '',

                    // تاریخ عضویت با فرمت شمسی
                    'registered_at' => verta($this->boombaan->created_at)->format('j F Y'),

                    // عدد ثابت یا رندوم برای تست
                    'reservation_acceptance_rate' => rand(70, 100) . '%',
                    'response_time_avg' => rand(3, 7) . ' دقیقه',

                    // تعداد اقامتگاه‌های فعال (فعلاً عدد رندوم برای تست)
                    'active_accommodations_count' => \App\Models\Accommodation::where('boombaan_id', $this->boombaan->id)
                        ->where('status', 1)
                        ->count(),
                ];
            }),

            'main_image' => $this->main_images ? asset('storage/' . $this->main_images) : null,
            'images' => $this->when($this->images, function () {
                $images = $this->images->map(function ($image) {
                    return [
                        'id' => $image->id,
                        'title' => $image->title,
                        'url' => asset('storage/' . $image->image),
                    ];
                })->toArray();

                if ($this->main_images) {
                    array_unshift($images, [
                        'id' => null,
                        'title' => 'عکس اصلی',
                        'url' => asset('storage/' . $this->main_images),
                    ]);
                }

                return $images;
            }, []),

            'rooms' => $this->when($this->rooms,
                function () {
                    return $this->rooms->map(function ($room) {
                        $priceRecord = $room->pricingCalendars()
                            ->orderBy('specific_date_price', 'asc')
                            ->first();

                        return [
                            'id' => $room->id,
                            'name' => strtr($room->name, ['0'=>'۰','1'=>'۱','2'=>'۲','3'=>'۳','4'=>'۴','5'=>'۵','6'=>'۶','7'=>'۷','8'=>'۸','9'=>'۹']),

                            'images' => $room->images && $room->images->isNotEmpty()
                                ? $room->images->map(function ($image) {
                                    return [
                                        'id' => $image->id,
                                        'url' => asset('storage/' . $image->image_path),
                                    ];
                                })->toArray()
                                : [],
                            'min_capacity' => $room->min_capacity,
                            'max_capacity' => $room->max_capacity,
                            'count' => $room->count,
                            'description' => $room->description,
                            'extra_price' => $room->extra_person_price,
                            'facilities' => $room->facilities->pluck('name'),
                            'price' => optional($priceRecord)->weekday_price ?? null,
                        ];
                    });
                },
                []
            ),

            'sleeping_spaces' => $this->when($this->sleeping_spaces, function () {
                return $this->sleeping_spaces->map(function ($space) {
                    return [
                        'id' => $space->id,
                        'room_name' => $space->room_name,
                        'type' => $space->type,
                        'type_fa' => AccommodationEnums::SleepingSpaceType[$space->type] ?? $space->type,
                        'count' => $space->count,
                    ];
                });
            }, []),
            'discount_rules' => $this->discountRules
                ->filter(function ($discountRule) {
                    return $discountRule->discount_percent > 0;
                })
                ->map(function ($discountRule) {
                    return [
                        'id' => $discountRule->id,
                        'title' => $discountRule->title,
                        'discount_percent' => $discountRule->discount_percent,
                        'min_days' => $discountRule->min_days,
                    ];
                })
                ->values(),
            'price' => $price,
            'discount_price' => $discountAmount,
            'final_price' => $price ? ($price - $discountAmount) : null,
            'discounts' => $discountsList,

            'rate' => '0',
            'rules' => $this->rules->map(function ($rule) use ($ruleLabels, $ruleValues) {
                $label = $ruleLabels[$rule->rule_key] ?? $rule->rule_key;
                $value = $ruleValues[$rule->value] ?? $rule->value;

                return "{$label} {$value}.";
            })->values(),
            'rules_text' => $this->rules->map(function ($rule) use ($ruleLabels, $ruleValues) {
                $label = $ruleLabels[$rule->rule_key] ?? $rule->rule_key;
                $value = $ruleValues[$rule->value] ?? $rule->value;
                return "{$label} {$value}";
            })->implode('. ') . '.',
            'related_accommodations' => $this->whenLoaded('boombaan', function () {
                $related = \App\Models\Accommodation::where('boombaan_id', $this->boombaan_id)
                    ->where('id', '!=', $this->id)
                    ->latest()
                    ->with('rooms')
                    ->take(5)
                    ->get();

                return AccommodationMiniResource::collection($related);
            }),
            'reservations_count' => $this->reservations()->count(),
            'facilities' => $this->facilities->pluck('name'), // فقط نام امکانات
            'is_favorited' => $this->isFavoritedBy(auth('passengers_api')->user()),
            'average_rating_text' => round($this->averageRating(), 1) . ' (' . $this->reviews()->count() . ' نظر ثبت شده)',
            'same_city_accommodations' => $this->whenLoaded('city', function () {
                $sameCity = \App\Models\Accommodation::where('city_id', $this->city_id)
                    ->where('id', '!=', $this->id)
                    ->where('status', 1)
                    ->latest()
                    ->take(5)
                    ->get();
            
                return AccommodationMiniResource::collection($sameCity);
            }),
            'status_step' => $this->status_step,
            'status_step_fa' => $statusSteps[$this->status_step] ?? $this->status_step,

            'created_at' => $this->created_at,
        ];
    }
}
