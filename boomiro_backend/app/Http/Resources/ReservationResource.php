<?php

namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class ReservationResource extends JsonResource
{
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'tracking_code' => $this->tracking_code,

            'user_details' => $this->passenger ? [
                'id' => $this->passenger->id,
                'full_name' => $this->passenger->full_name,
                'mobile' => $this->passenger->mobile,
            ] : null,

            'subject' => $this->accommodation ? [
                'accommodation_name' => $this->accommodation->name,
                'accommodation_id' => $this->accommodation->id,
                'checkin' => $this->checkin,
                'checkout' => $this->checkout,
                'guests_count' => $this->guests_count,
            ] : null,

            'registration_date' => $this->created_at->format('Y-m-d H:i:s'),
            'registration_date_persian' => verta($this->created_at)->format('Y/m/d H:i'),

            'reservation_status' => [
                'status' => $this->status,
                'status_label' => \App\Models\AccommodationReservation::STATUSES[$this->status] ?? $this->status,
            ],

            'financial' => [
                'final_price' => $this->final_price,
                'payment_type' => $this->payment_type
                    ? \App\Models\AccommodationReservation::PAYMENT_TYPES[$this->payment_type]
                    : null,
            ],

            'important_dates' => [
                'approved_at' => $this->approved_at?->format('Y-m-d H:i:s'),
                'cancelled_at' => $this->cancelled_at?->format('Y-m-d H:i:s'),
                'sent_confirm_date_time' => $this->sent_confirm_date_time?->format('Y-m-d H:i:s'),
                'expire_confirm_date_time' => $this->expire_confirm_date_time?->format('Y-m-d H:i:s'),
            ],

            'guests' => $this->guests ? $this->guests->map(fn($guest) => [
                'full_name' => $guest->full_name,
                'national_code' => $guest->national_code,
            ]) : collect(),

            'can_approve' => in_array($this->status, ['awaiting_host']),
            'can_reject' => in_array($this->status, ['awaiting_host']),
            'can_cancel' => in_array($this->status, ['awaiting_host', 'awaiting_payment', 'paid']),
        ];
    }
}
