<?php

namespace App\Http\Resources;

use Ariaieboy\Jalali\Jalali;
use App\Models\Vehicles;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Str;


class TourCardResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray($request)
    {
        return [
            'id'           => $this->id,
            'title' => strtr(Str::words($this->title, 8, '...'), [
                '0'=>'۰','1'=>'۱','2'=>'۲','3'=>'۳','4'=>'۴',
                '5'=>'۵','6'=>'۶','7'=>'۷','8'=>'۸','9'=>'۹'
            ]),
            'base_price'   => $this->base_price,
            'capacity' => $this->capacity,
            'remaining_capacity' => $this->capacity - $this->reservations()->where('status', 'paid')->sum('guests_count'),
            'trip_type'    => $this->trip_type,
            'origin_city'  => optional($this->origin_city)->name,
            'main_image' => $this->main_images ? asset('storage/' . $this->main_images) : null,
            'images' => $this->when($this->images, function () {
                return $this->images->map(function ($image) {
                    return [
                        'id' => $image->id,
                        'title' => $image->title,
                        'url' => asset('storage/' . $image->image_path),
                    ];
                });
            }, []),
            'is_group_allowed' => $this->is_featured,
            'categories'   => $this->categories->pluck('name'),
            'is_favorited' => $this->isFavoritedBy(auth('passengers_api')->user()),
            'tour_leader' => $this->when($this->tourLeader, [
                'id' => $this->tourLeader->id ?? null,
                'full_name' => $this->tourLeader->full_name ?? null,
                'avatar' => $this->tourLeader && $this->tourLeader->avatar ? asset('storage/' . $this->tourLeader->avatar) : '',
            ]),
            'transport_type' => Vehicles::find($this->transport_type)?->title,
            'duration_days' => $this->duration_days,
            'nights' => $this->nights,
            'departure_at' => $this->departure_at
                ? Jalali::forge($this->departure_at)->format('%B %Y') // مثل "مهر 1404"
                : null,
            'departure_at_shamsi' => $this->departure_at
                ? Jalali::forge($this->departure_at)->format('%e %B %Y')
                : null,
            
            'return_at_shamsi' => $this->return_at
                ? Jalali::forge($this->return_at)->format('%e %B %Y')
                : null,

            'last_minute' => $this->departure_at
                ? Carbon::now()->diffInHours(Carbon::parse($this->departure_at), false) <= 24
                : false,
                
            'is_expired_or_full' => $this->capacity <= 0 
            || ($this->departure_at && Carbon::parse($this->departure_at)->isPast()),
            
            'is_full' => $this->capacity <= 0,
            'is_expired' => $this->departure_at && Carbon::parse($this->departure_at)->isPast(),

        ];
    }
}
