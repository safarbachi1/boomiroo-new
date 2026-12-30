<?php

namespace App\Http\Resources;

use App\Models\TourReservation;
use Ariaieboy\Jalali\Jalali;
use Illuminate\Http\Resources\Json\JsonResource;

class TourReservationResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'tracking_code' => $this->tracking_code,
            'tour' => $this->tour ? [
                'id' => $this->tour->id,
                'name' => $this->tour->title,
                'description' => $this->tour->description,
                'images' => $this->when(true, function () {
                    $images = [];

                    if ($this->tour->main_images) {
                        $images[] = [
                            'url' => asset('storage/' . $this->tour->main_images),
                        ];
                    }
                    if ($this->tour->images && is_iterable($this->tour->images)) {
                        foreach ($this->tour->images as $image) {
                            $images[] = [
                                'url' => asset('storage/' . $image->image_path),
                            ];
                        }
                    }

                    return $images;
                }, []),
                'accommodation' => $this->tour->accommodation ? [
                    'id' => $this->tour->accommodation->id,
                    'name' => $this->tour->accommodation->name,
                    'description' => $this->tour->accommodation->description,
                    'type' => $this->tour->accommodation->type,
                    'type_fa' => \App\Enums\AccommodationEnums::TYPE[$this->tour->accommodation->type] ?? $this->tour->accommodation->type,
                    'main_image' => $this->tour->accommodation->main_images ? asset('storage/' . $this->tour->accommodation->main_images) : null,
                    'images' => $this->when($this->tour->accommodation->images, function () {
                        $images = $this->tour->accommodation->images->map(function ($image) {
                            return [
                                'id' => $image->id,
                                'title' => $image->title,
                                'url' => asset('storage/' . $image->image),
                            ];
                        })->toArray();

                        if ($this->tour->accommodation->main_images) {
                            array_unshift($images, [
                                'id' => null,
                                'title' => 'عکس اصلی',
                                'url' => asset('storage/' . $this->tour->accommodation->main_images),
                            ]);
                        }

                        return $images;
                    }, []),
                ] : null,

            ] : null,
            'departure_at' => $this->tour->departure_at?->format('Y-m-d H:i'),
            'return_at' => $this->tour->return_at?->format('Y-m-d H:i'),
            'departure_at_shamsi' => $this->tour->departure_at
                ? Jalali::forge($this->tour->departure_at)->format('%Y/%m/%d %H:i')
                : null,

            'return_at_shamsi' => $this->tour->return_at
                ? Jalali::forge($this->tour->return_at)->format('%Y/%m/%d %H:i')
                : null,
            'status' => $this->status,
            'status_label' => TourReservation::STATUSES[$this->status] ?? $this->status,
            'guests_count' => $this->guests_count,
            'is_instant' => $this->is_instant,
            'final_price' => $this->final_price,
            'approved_at' => optional($this->approved_at)->format('Y-m-d H:i'),
            'cancelled_at' => optional($this->cancelled_at)->format('Y-m-d H:i'),
            'created_at' => $this->created_at->format('Y-m-d H:i'),
            'guests' => $this->guests->map(function ($guest) {
                return [
                    'id' => $guest->id,
                    'full_name' => $guest->full_name,
                    'national_code' => $guest->national_code,
                    'birth_date' => $guest->birth_date,
                    'gender' => $guest->gender
                ];
            }),

            'payment' => $this->onlinePayment ? [
                'payment_reference' => $this->onlinePayment->payment_reference,
                'amount' => $this->onlinePayment->amount,
                'paid_at' => optional($this->onlinePayment->paid_at)->format('Y-m-d H:i'),
            ] : null,
        ];
    }
}
