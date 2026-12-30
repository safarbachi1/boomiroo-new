<?php

namespace App\Http\Resources;

use App\Models\AccommodationReservation;
use Illuminate\Http\Resources\Json\JsonResource;

class AccommodationReservationResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'tracking_code' => $this->tracking_code,
            'accommodation' => $this->accommodation ? [
                'id' => $this->accommodation->id,
                'name' => $this->accommodation->name,
                'address' => $this->accommodation->address,
                'description' => $this->accommodation->description,
                'images' => $this->when(true, function () {
                    $images = [];
                    if ($this->room_id) {
                        foreach ($this->room->images as $image) {
                            $images[] = [
                                'url' => asset('storage/' . $image->image_path),
                            ];
                        }
                    }
                    if ($this->accommodation->main_images) {
                        $images[] = [
                            'url' => asset('storage/' . $this->accommodation->main_images),
                        ];
                    }
                    if ($this->accommodation->images && is_iterable($this->accommodation->images)) {
                        foreach ($this->accommodation->images as $image) {
                            $images[] = [
                                'url' => asset('storage/' . $image->image),
                            ];
                        }
                    }
    
                    return $images;
                }, []),
                'city' => optional($this->accommodation->city)->name,
                'land_area' => $this->accommodation->land_area,
                'max_capacity' => $this->accommodation->max_capacity,
            ] : null,
            'room' => $this->when(isset($this->room), function () {
                return [
                    'id' => $this->room->id,
                    'name' => $this->room->name,
                    'min_capacity' => $this->room->min_capacity,
                    'max_capacity' => $this->room->max_capacity,
                ];
            }),
            'checkin' => $this->checkin,
            'checkout' => $this->checkout,
            'status' => $this->status,
            'status_label' => AccommodationReservation::STATUSES[$this->status] ?? $this->status,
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
