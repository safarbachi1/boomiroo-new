<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AccommodationMiniResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray($request)
    {
        $priceRecord = null;

        if ($this->type === 'ecolodge') {
            $room = $this->rooms()->first();
            if ($room && $room->pricingCalendars()->exists()) {
                $priceRecord = $room->pricingCalendars()
                    ->orderBy('specific_date_price', 'asc')
                    ->first();
            }
        } else {
            $priceRecord = $this->pricingCalendars()
                ->orderBy('specific_date_price', 'asc')
                ->first();
        }

        $price = optional($priceRecord)->weekday_price ?? null;
        return [
            'id' => $this->id,
            'name' => $this->name,
            'type' => $this->type,
            'type_fa' => \App\Enums\AccommodationEnums::TYPE[$this->type] ?? $this->type,
            'main_image' => $this->main_images ? asset('storage/' . $this->main_images) : null,
            'address' => implode(' - ', array_filter([
                optional($this->province)->name,
                optional($this->city)->name,
                optional($this->village)->name,
            ])),
            'rate' => round($this->averageRating(), 1),
            'images' => $this->when(true, function () {
                $images = [];
                if ($this->relationLoaded('room') && $this->room?->images) {
                    foreach ($this->room->images as $image) {
                        $images[] = [
                            'url' => asset('storage/' . $image->image_path),
                        ];
                    }
                }
                if ($this->main_images) {
                    $images[] = [
                        'url' => asset('storage/' . $this->main_images),
                    ];
                }
                if ($this->images && is_iterable($this->images)) {
                    foreach ($this->images as $image) {
                        $images[] = [
                            'url' => asset('storage/' . $image->image),
                        ];
                    }
                }

                return $images;
            }, []),


            'land_area' => $this->land_area,
            'max_capacity' => $this->max_capacity,
            'price' => $price,
            'room' => $this->when(isset($this->room), function () {
                return [
                    'id' => $this->room->id,
                    'name' => $this->room->name,
                    'min_capacity' => $this->room->min_capacity,
                    'max_capacity' => $this->room->max_capacity,
                ];
            }),
            'room' => $this->when(isset($this->room), function () {
                return [
                    'id' => $this->room->id,
                    'name' => $this->room->name,
                    'min_capacity' => $this->room->min_capacity,
                    'max_capacity' => $this->room->max_capacity,
                    'count' => $this->room->count,
                ];
            }),
            'rooms_count' => $this->when($this->relationLoaded('rooms'), function () {
                return $this->rooms->sum('count');
            }),
        ];
    }
}
