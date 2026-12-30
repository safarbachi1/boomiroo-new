<?php

namespace App\Http\Resources;

use App\Enums\AccommodationEnums;
use App\Models\Vehicles;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TourResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $CancelPolicy = [
            'partial_refund_until_48h' => 'از زمان ثبت نام تا 48 ساعت قبل از حرکت تور شامل 70 درصد جریمه می‌شود. از 48 ساعت قبل از سفر تا زمان حرکت تور وجهی عودت داده نمی‌شود*',
            'non_refundable_charter' => 'تور در تمامی ایام به‌صورت چارتر بوده و غیر قابل کنسلی است.*',
        ];

        $accommodation = $this->accommodation;
        $price = null;
        
        if ($accommodation && $accommodation->type === 'ecolodge') {
            $room = $accommodation->rooms->first();
            if ($room && $room->pricingCalendars->isNotEmpty()) {
                $price = $room->pricingCalendars->sortBy('specific_date_price')->first()->weekday_price ?? null;
            }
        } elseif ($accommodation && $accommodation->pricingCalendars->isNotEmpty()) {
            $price = $accommodation->pricingCalendars->sortBy('specific_date_price')->first()->weekday_price ?? null;
        }

        $formatAccommodation = function ($accommodation) {
            if (!$accommodation) {
                return null;
            }

            $price = null;
            if ($accommodation?->type === 'ecolodge') {
                $room = $accommodation->rooms->first();
                if ($room && $room->pricingCalendars->isNotEmpty()) {
                    $price = $room->pricingCalendars->sortBy('specific_date_price')->first()->weekday_price ?? null;
                }
            } else {
                if ($accommodation->pricingCalendars->isNotEmpty()) {
                    $price = $accommodation->pricingCalendars->sortBy('specific_date_price')->first()->weekday_price ?? null;
                }
            }

            $images = [];
            if ($accommodation->images) {
                $images = $accommodation->images->map(function ($image) {
                    return [
                        'id' => $image->id,
                        'title' => $image->title,
                        'url' => asset('storage/' . $image->image),
                    ];
                })->toArray();

                if ($accommodation->main_images) {
                    array_unshift($images, [
                        'id' => null,
                        'title' => 'عکس اصلی',
                        'url' => asset('storage/' . $accommodation->main_images),
                    ]);
                }
            }

            return [
                'id' => $accommodation->id,
                'name' => $accommodation->name,
                'description' => $accommodation->description,
                'type' => $accommodation->type,
                'type_fa' => \App\Enums\AccommodationEnums::TYPE[$accommodation->type] ?? $accommodation->type,
                'main_image' => $accommodation->main_images ? asset('storage/' . $accommodation->main_images) : null,
                'images' => $images,
                'city' => optional($accommodation->city)->name,
                'land_area' => $accommodation->land_area,
                'max_capacity' => $accommodation->max_capacity,
                'price' => $price,
            ];
        };

        $accommodations = $this->accommodations()->map($formatAccommodation)->filter()->values();

        return [
            'id' => $this->id,
            'title' => strtr($this->title, ['0'=>'۰','1'=>'۱','2'=>'۲','3'=>'۳','4'=>'۴','5'=>'۵','6'=>'۶','7'=>'۷','8'=>'۸','9'=>'۹']),
            'description' => $this->description,
            'class' => $this->class?->name,
            'status' => $this->status,
            'is_featured' => $this->is_featured,
            'base_price' => $this->base_price,
            'departure_at' => $this->departure_at?->format('Y-m-d H:i'),
            'return_at' => $this->return_at?->format('Y-m-d H:i'),
            'transport_type' => Vehicles::find($this->transport_type)?->title,
            'transport_detail' => $this->transport_detail,
            'accommodation_type' => $this->accommodation_type,
            'accommodation_type_fa' => AccommodationEnums::TYPE[$this->accommodation_type] ?? $this->accommodation_type,
            'accommodation' => $this->accommodation ? [
                'id' => $this->accommodation->id,
                'name' => $this->accommodation->name,
                'description' => $this->accommodation->description,
                'type' => $this->accommodation->type,
                'type_fa' => \App\Enums\AccommodationEnums::TYPE[$this->accommodation->type] ?? $this->accommodation->type,
                'main_image' => $this->accommodation->main_images ? asset('storage/' . $this->accommodation->main_images) : null,
                'images' => $this->when($this->accommodation->images, function () {
                    $images = $this->accommodation->images->map(function ($image) {
                        return [
                            'id' => $image->id,
                            'title' => $image->title,
                            'url' => asset('storage/' . $image->image),
                        ];
                    })->toArray();

                    if ($this->accommodation->main_images) {
                        array_unshift($images, [
                            'id' => null,
                            'title' => 'عکس اصلی',
                            'url' => asset('storage/' . $this->accommodation->main_images),
                        ]);
                    }

                    return $images;
                }, []),
                'city' => optional($this->accommodation->city)->name,
                'land_area' => $this->accommodation->land_area,
                'max_capacity' => $this->accommodation->max_capacity,
                'price' => $price,
            ] : null,
            'accommodations' => $accommodations,
            'duration_days' => $this->duration_days,
            'nights' => $this->nights,
            'capacity' => $this->capacity,
            'is_group_allowed' => $this->is_group_allowed,
            'min_age' => $this->min_age,
            'max_age' => $this->max_age,
            'difficulty_level' => $this->difficulty_level,
            'difficulty_level_label' => \App\Enums\TourDifficultyLevel::Descriptions[$this->difficulty_level] ?? $this->difficulty_level,
            'adults_only' => $this->adults_only,
            'included_services' => $this->included_services,
            'excluded_services' => $this->excluded_services,
            'required_documents' => $this->required_documents,
            'rules' => $this->rules,
            'main_image' => $this->main_images ? asset('storage/' . $this->main_images) : null,
            'images' => $this->when($this->images, function () {
                $images = $this->images->map(function ($image) {
                    return [
                        'id' => $image->id,
                        'title' => $image->title,
                        'url' => asset('storage/' . $image->image_path),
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
            'cancellation_policy' => $CancelPolicy[$this->cancellation_policy] ?? $this->cancellation_policy,
            'origin_city' => $this->origin_city?->name,
            'origin_city' => $this->origin_city ? [
                'id' => $this->origin_city->id,
                'name' => $this->origin_city->name,
                'latitude' => $this->origin_city->latitude,
                'longitude' => $this->origin_city->longitude,
            ] : null,
            'destination_cities' => \App\Models\Location\City::whereIn('id', $this->destination_city_id ?? [])->get()->map(fn($city) => [
                'id' => $city->id,
                'name' => $city->name,
                'latitude' => $city->latitude,
                'longitude' => $city->longitude,
            ]),
            'tour_leader' => $this->tourLeader ? [
                'id' => $this->tourLeader->id,
                'name' => $this->tourLeader->full_name,
                'avatar' => $this->tourLeader && $this->tourLeader->avatar
                    ? asset('storage/' . $this->tourLeader->avatar)
                    : '',
                'registered_at' => verta($this->tourLeader->created_at)->format('j F Y'),
            ] : null,
            'trip_type' => $this->trip_type,
            'trip_type_fa' => self::TripTypeText($this->trip_type),
            'categories' => $this->categories->pluck('title'),
            'itineraries' => $this->itineraries->map(fn($item) => [
                'day' => $item->day,
                'title' => $item->title,
                'description' => $item->description,
                'meals' => [
                    'breakfast' => (bool) $item->breakfast,
                    'lunch'     => (bool) $item->lunch,
                    'dinner'    => (bool) $item->dinner,
                    'snack'     => (bool) $item->snack,
                ],
                'meals_text' => collect([
                    $item->breakfast ? 'صبحانه' : null,
                    $item->lunch ? 'نهار' : null,
                    $item->dinner ? 'شام' : null,
                    $item->snack ? 'میان وعده' : null,
                ])->filter()->implode('، ')
            ]),

            'locations' => $this->locations->map(fn($loc) => [
                'title' => $loc->title,
                'lat' => $loc->lat,
                'lng' => $loc->lng,
                'day' => $loc->day,
            ]),
            'average_rating' => round($this->averageRating(), 1),
            'is_favorited' => $this->isFavoritedBy(auth('passengers_api')->user()),
                
            'is_expired_or_full' => $this->capacity <= 0 
            || ($this->departure_at && Carbon::parse($this->departure_at)->isPast()),
            
            'is_full' => $this->capacity <= 0,
            'is_expired' => $this->departure_at && Carbon::parse($this->departure_at)->isPast(),
        ];
    }

    public static function TripTypeText(?string $type): ?string
    {
        return match ($type) {
            'domestic' => 'داخلی',
            'international' => 'خارجی',
            default => null
        };
    }
}
