<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Ariaieboy\Jalali\Jalali;

class FinancialTransactionResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'amount' => $this->amount,
            'amount_formatted' => number_format($this->amount) . ' تومان',
            'type' => $this->type,
            'type_label' => $this->getTypeLabel(),
            'section' => $this->section,
            'section_label' => $this->getSectionLabel(),
            'state' => $this->state,
            'state_label' => $this->getStateLabel(),
            'description' => $this->description,
            'before_wallet' => $this->before_wallet,
            'after_wallet' => $this->after_wallet,
            'online_payment' => $this->online_payment,
            'created_at' => $this->created_at,
            'created_at_shamsi' => $this->getShamsiDate(),
            'created_at_formatted' => $this->getFormattedDate(),
            
            // Related data
            'passenger' => $this->when($this->passenger, [
                'id' => $this->passenger?->id,
                'full_name' => $this->passenger?->full_name,
            ]),
            
            'reservation' => $this->when($this->reservationable, [
                'id' => $this->reservationable?->id,
                'type' => $this->getReservationType(),
                'title' => $this->getReservationTitle(),
                'status' => $this->getReservationStatus(),
                'final_price' => $this->getReservationPrice(),
            ]),
            
            // Status indicators
            'is_successful' => $this->state === 3,
            'is_pending' => in_array($this->state, [1, 2]),
            'is_charge' => $this->type === 1,
            'is_deduction' => $this->type === 2,
            
            // Additional metadata
            'metadata' => [
                'wallet_change' => $this->after_wallet - $this->before_wallet,
                'transaction_direction' => $this->type === 1 ? 'incoming' : 'outgoing',
                'payment_method' => $this->online_payment ? 'online' : 'wallet',
            ]
        ];
    }

    /**
     * Get type label in Persian
     */
    private function getTypeLabel(): string
    {
        return match ($this->type) {
            1 => 'شارژ',
            2 => 'کسر',
            default => 'نامشخص'
        };
    }

    /**
     * Get section label in Persian
     */
    private function getSectionLabel(): string
    {
        return match ($this->section) {
            1 => 'رزرو اقامتگاه',
            2 => 'رزرو تور',
            3 => 'شارژ-کسر در پنل',
            4 => 'شارژ کیف پول',
            5 => 'پرداخت قسط',
            default => 'نامشخص'
        };
    }

    /**
     * Get state label in Persian
     */
    private function getStateLabel(): string
    {
        return match ($this->state) {
            1 => 'ثبت اولیه',
            2 => 'ورود به درگاه پرداخت',
            3 => 'پرداخت موفق',
            default => 'نامشخص'
        };
    }

    /**
     * Get Shamsi date
     */
    private function getShamsiDate(): ?string
    {
        return $this->created_at ? 
            Jalali::fromDateTime($this->created_at)->format('%Y/%m/%d %H:%M') : 
            null;
    }

    /**
     * Get formatted date
     */
    private function getFormattedDate(): ?string
    {
        return $this->created_at ? 
            Jalali::fromDateTime($this->created_at)->format('%d %B %Y ساعت %H:%M') : 
            null;
    }

    /**
     * Get reservation type
     */
    private function getReservationType(): ?string
    {
        if (!$this->reservationable) {
            return null;
        }

        return match (get_class($this->reservationable)) {
            'App\Models\AccommodationReservation' => 'accommodation',
            'App\Models\TourReservation' => 'tour',
            default => 'unknown'
        };
    }

    /**
     * Get reservation title
     */
    private function getReservationTitle(): ?string
    {
        if (!$this->reservationable) {
            return null;
        }

        return match (get_class($this->reservationable)) {
            'App\Models\AccommodationReservation' => $this->reservationable->accommodation?->name,
            'App\Models\TourReservation' => $this->reservationable->tour?->title,
            default => null
        };
    }

    /**
     * Get reservation status
     */
    private function getReservationStatus(): ?string
    {
        if (!$this->reservationable) {
            return null;
        }

        return $this->reservationable->status ?? null;
    }

    /**
     * Get reservation price
     */
    private function getReservationPrice(): ?float
    {
        if (!$this->reservationable) {
            return null;
        }

        return $this->reservationable->final_price ?? null;
    }
}
