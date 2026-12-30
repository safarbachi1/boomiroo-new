<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\PricingCalendar;
use App\Models\Room;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Hekmatinasser\Verta\Verta;
use Ariaieboy\Jalali\Jalali;
use App\Models\Accommodation;
use App\Models\AccommodationReservation;



class PricingCalendarController extends Controller
{

// ...

public function getNights(Request $request)
{
    $startDate = Carbon::today();
    $endDate = $startDate->copy()->addDays(120);

    $nights = [];

    if ($request->filled('room_id')) {
        $room = Room::findOrFail($request->query('room_id'));
        $accommodation = $room->accommodation;

        $specificDates = PricingCalendar::where('room_id', $room->id)
            ->whereNotNull('specific_date_price')
            ->whereBetween('date', [$startDate, $endDate])
            ->get()
            ->keyBy(fn($item) => $item->date->toDateString());

        $seasonalPricing = PricingCalendar::where('room_id', $room->id)
            ->whereNull('date')
            ->get()
            ->keyBy('season_name');

        $reservations = AccommodationReservation::where('accommodation_id', $accommodation->id)
            ->where('room_id', $room->id)
            ->whereIn('status', ['awaiting_host', 'awaiting_payment', 'paid'])
            ->where(function ($query) use ($startDate, $endDate) {
                $query->whereBetween('checkin', [$startDate, $endDate->copy()->subDay()])
                    ->orWhereBetween('checkout', [$startDate->copy()->addDay(), $endDate])
                    ->orWhere(function ($q) use ($startDate, $endDate) {
                        $q->where('checkin', '<=', $startDate)->where('checkout', '>=', $endDate);
                    });
            })->get();

        for ($date = $startDate->copy(); $date <= $endDate; $date->addDay()) {
            $formattedDate = $date->toDateString();
            $entry = null;
            $price = null;

            if ($specificDates->has($formattedDate)) {
                $entry = $specificDates->get($formattedDate);
                $price = $entry->specific_date_price;
            } elseif ($seasonalPricing->has($this->getSeason($date))) {
                $entry = $seasonalPricing->get($this->getSeason($date));
                $price = $this->resolveSeasonalPrice($entry, $date);
            }

            if (!$price) continue;

            $isDateReserved = $reservations->contains(function ($reservation) use ($date) {
                return $date->between($reservation->checkin, $reservation->checkout->copy()->subDay());
            });

            $isUnavailable = (bool) ($entry->is_unavailable ?? false) || $isDateReserved;

            $nights[] = [
                'date' => (new Verta($formattedDate))->format('Y/m/d'),
                'price' => (int) $price,
                'is_instant' => ! (bool) $room->accommodation->requires_approval,
                'is_unavailable' => $isUnavailable,
                'is_weekend' => $this->isCustomWeekend($date),
                'is_peak' => $this->isPeakDay($date),
                'is_holiday' => $this->isHoliday($date),
            ];
        }

        return response()->json([
            'room' => [
                'id' => $room->id,
                'units_count' => $room->units_count ?? 1,
                'stays_min' => $room->stays_min ?? 1,
                'stays_max' => $room->stays_max ?? null,
                'permission_change_instant' => true,
            ],
            'nights' => $nights,
        ]);
    } elseif ($request->filled('accommodation_id')) {
        $accommodationId = $request->query('accommodation_id');
        $accommodation = Accommodation::findOrFail($accommodationId);

        $specificDates = PricingCalendar::where('accommodation_id', $accommodationId)
            ->whereNull('room_id')
            ->whereNotNull('specific_date_price')
            ->whereBetween('date', [$startDate, $endDate])
            ->get()
            ->keyBy(fn($item) => $item->date->toDateString());

        $seasonalPricing = PricingCalendar::where('accommodation_id', $accommodationId)
            ->whereNull('room_id')
            ->whereNull('date')
            ->get()
            ->keyBy('season_name');

        $reservations = AccommodationReservation::where('accommodation_id', $accommodation->id)
            ->whereNull('room_id')
            ->whereIn('status', ['awaiting_host', 'awaiting_payment', 'paid'])
            ->where(function ($query) use ($startDate, $endDate) {
                $query->whereBetween('checkin', [$startDate, $endDate->copy()->subDay()])
                    ->orWhereBetween('checkout', [$startDate->copy()->addDay(), $endDate])
                    ->orWhere(function ($q) use ($startDate, $endDate) {
                        $q->where('checkin', '<=', $startDate)->where('checkout', '>=', $endDate);
                    });
            })->get();

        for ($date = $startDate->copy(); $date <= $endDate; $date->addDay()) {
            $formattedDate = $date->toDateString();
            $entry = null;
            $price = null;

            if ($specificDates->has($formattedDate)) {
                $entry = $specificDates->get($formattedDate);
                $price = $entry->specific_date_price;
            } elseif ($seasonalPricing->has($this->getSeason($date))) {
                $entry = $seasonalPricing->get($this->getSeason($date));
                $price = $this->resolveSeasonalPrice($entry, $date);
            }

            if (!$price) continue;

            $isDateReserved = $reservations->contains(function ($reservation) use ($date) {
                return $date->between($reservation->checkin, $reservation->checkout->copy()->subDay());
            });

            $isUnavailable = (bool) ($entry->is_unavailable ?? false) || $isDateReserved;

            $nights[] = [
                'date' => (new Verta($formattedDate))->format('Y/m/d'),
                'price' => (int) $price,
                'is_instant' => ! (bool) $accommodation->requires_approval,
                'is_unavailable' => $isUnavailable,
                'is_weekend' => $this->isCustomWeekend($date),
                'is_peak' => $this->isPeakDay($date),
                'is_holiday' => $this->isHoliday($date),
            ];
        }

        return response()->json([
            'accommodation' => [
                'id' => $accommodation->id,
                'title' => $accommodation->title,
                'stays_min' => $accommodation->stays_min ?? 1,
                'stays_max' => $accommodation->stays_max ?? null,
            ],
            'nights' => $nights,
        ]);
    }

    return response()->json(['message' => 'room_id or accommodation_id is required'], 400);
}
    protected  function resolveSeasonalPrice($entry, Carbon $date): ?int
    {
        return match (true) {
            $this->hasSpecificPrice($entry) => $entry->specific_date_price,
            $this->isPeakDay($date) && $entry->peak_price => $entry->peak_price,
            $this->isCustomWeekend($date) && $entry->weekend_price => $entry->weekend_price,
            default => $entry->weekday_price,
        };
    }
    protected  function isCustomWeekend(Carbon $date): bool
    {
        return $date->isThursday() || $date->isFriday();
    }

    protected  function getSeason(Carbon $date): string
    {
        $month = $date->month;

        return match (true) {
            $month >= 3 && $month <= 5 => 'spring',
            $month >= 6 && $month <= 8 => 'summer',
            $month >= 9 && $month <= 11 => 'autumn',
            default => 'winter',
        };
    }


    protected  function hasSpecificPrice($entry): bool
    {
        return !is_null($entry->specific_date_price);
    }

    protected  function isHoliday(Carbon $date): bool
    {
        if ($date->isFriday()) {
            return true;
        }

        return \DB::table('special_days')
            ->whereDate('date', $date->toDateString())
            ->where('type', 'holiday')
            ->exists();
    }


    protected  function isPeakDay(Carbon $date): bool
    {
        return \DB::table('special_days')
            ->whereDate('date', $date->toDateString())
            ->where('type', 'peak')
            ->exists();
    }
    public static function convertPersianDateToGregorian($shamsiDate)
    {
        $englishDate = strtr($shamsiDate, ['۰' => '0', '۱' => '1', '۲' => '2', '۳' => '3', '۴' => '4', '۵' => '5', '۶' => '6', '۷' => '7', '۸' => '8', '۹' => '9']);

        return Jalali::fromFormat('Y-m-d', $englishDate)->toCarbon();
    }
}
