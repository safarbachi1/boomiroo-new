<?php

namespace App\Services;

use App\Models\Accommodation;
use App\Models\Discount;
use App\Models\DiscountRule;
use App\Models\PricingCalendar;
use App\Models\Room;
use Carbon\Carbon;

class PriceCalculator
{
    // این دو متد باید مشابه متدهای تو باشه
    protected function resolveSeasonalPrice($entry, Carbon $date): ?int
    {
        return match (true) {
            $this->hasSpecificPrice($entry) => $entry->specific_date_price,
            $this->isPeakDay($date) && $entry->peak_price => $entry->peak_price,
            $this->isCustomWeekend($date) && $entry->weekend_price => $entry->weekend_price,
            default => $entry->weekday_price,
        };
    }

    protected function isCustomWeekend(Carbon $date): bool
    {
        return $date->isThursday() || $date->isFriday();
    }

    protected function getSeason(Carbon $date): string
    {
        $month = $date->month;

        return match (true) {
            $month >= 3 && $month <= 5 => 'spring',
            $month >= 6 && $month <= 8 => 'summer',
            $month >= 9 && $month <= 11 => 'autumn',
            default => 'winter',
        };
    }

    protected function hasSpecificPrice($entry): bool
    {
        return ! is_null($entry->specific_date_price);
    }

    protected function isHoliday(Carbon $date): bool
    {
        if ($date->isFriday()) {
            return true;
        }

        return \DB::table('special_days')
            ->whereDate('date', $date->toDateString())
            ->where('type', 'holiday')
            ->exists();
    }

    public function isPeakDay(Carbon $date): bool
    {
        return \DB::table('special_days')
            ->whereDate('date', $date->toDateString())
            ->where('type', 'peak')
            ->exists();
    }

    /**
     * محاسبه قیمت نهایی اقامتگاه یا اتاق
     *
     * @return array ['total_price' => int, 'nights' => array, 'discount_amount' => int]
     */
    public function calculate(?int $roomId, ?int $accommodationId, Carbon $checkin, Carbon $checkout, int $guestsCount): array
    {
        $isRoom = $roomId !== null;
        $entity = null;
        if ($isRoom) {
            $entity = Room::findOrFail($roomId);
            $accommodation = $entity->accommodation;
        } else {
            $accommodation = Accommodation::findOrFail($accommodationId);
            $entity = $accommodation;
        }

        $specificDates = PricingCalendar::where(function ($q) use ($isRoom, $entity) {
            if ($isRoom) {
                $q->where('room_id', $entity->id);
            } else {
                $q->where('accommodation_id', $entity->id)->whereNull('room_id');
            }
        })->whereNotNull('specific_date_price')
            ->whereBetween('date', [$checkin, $checkout->copy()->subDay()])
            ->get()
            ->keyBy(fn ($item) => $item->date->toDateString());

        $seasonalPricing = PricingCalendar::where(function ($q) use ($isRoom, $entity) {
            if ($isRoom) {
                $q->where('room_id', $entity->id);
            } else {
                $q->where('accommodation_id', $entity->id)->whereNull('room_id');
            }
        })->whereNull('date')->get()->keyBy('season_name');

        $sum = 0;
        $nights = [];

        for ($date = $checkin->copy(); $date < $checkout; $date->addDay()) {
            $formattedDate = $date->toDateString();
            $price = null;

            if ($specificDates->has($formattedDate)) {
                $price = $specificDates->get($formattedDate)->specific_date_price;
            } else {
                $season = $this->getSeason($date);
                if ($seasonalPricing->has($season)) {
                    $entry = $seasonalPricing->get($season);
                    $price = $this->resolveSeasonalPrice($entry, $date);
                }
            }

            if ($price === null) {
                continue;
            }

            $nights[] = [
                'date' => $formattedDate,
                'price' => $price,
                'price_after_discount' => $price,
                'discount_type' => null,
            ];

            $sum += $price;
        }

        // محاسبه تعداد شب‌ها
        $nightsCount = $checkin->diffInDays($checkout);

        // اعمال تخفیف از مدل Discount
        $discount = Discount::where(function ($q) use ($accommodation) {
            $q->where('accommodation_id', $accommodation->id)
                ->orWhere('applies_to', 'all_accommodations');
        })
            ->where('plan_type', 'accommodation')
            ->where('type', '!=', 'code') // ← این خط تخفیف‌های کدی را حذف می‌کند
            ->where('start_at', '<=', now())
            ->where('end_at', '>=', now())
            ->first();

        $discountAmount = 0;
        if ($discount) {
            if ($discount->percent) {
                $discountAmount = intval($sum * $discount->percent / 100);
            } elseif ($discount->amount) {
                $discountAmount = intval($discount->amount);
            }
        }

        // اعمال تخفیف از DiscountRule بر اساس تعداد شب‌ها
        $discountRuleAmount = 0;
        $applicableDiscountRule = $accommodation->discountRules()
            ->where('min_days', '<=', $nightsCount)
            ->orderBy('min_days', 'desc')
            ->orderBy('discount_percent', 'desc')
            ->first();

        if ($applicableDiscountRule && $applicableDiscountRule->discount_percent) {
            $discountRuleAmount = intval($sum * $applicableDiscountRule->discount_percent / 100);
        }

        // مجموع تخفیف‌ها
        $totalDiscountAmount = $discountAmount + $discountRuleAmount;
        $sum -= $totalDiscountAmount;

        return [
            'total_price' => $sum,
            'nights' => $nights,
            'discount_amount' => $discountAmount,
            'discount_rule_amount' => $discountRuleAmount,
            'total_discount_amount' => $totalDiscountAmount,
            'accommodation' => $accommodation,
            'entity' => $entity,
        ];
    }
}
