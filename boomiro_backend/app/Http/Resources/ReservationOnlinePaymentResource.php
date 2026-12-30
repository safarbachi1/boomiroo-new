<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use App\Models\Reservation;
use App\Models\ReservationOnlinePayment;
use Ariaieboy\Jalali\Jalali;

use App\Models\PassengerWalletTransactions;

class ReservationOnlinePaymentResource extends JsonResource
{
    /**
     * Transform the resource collection into an array.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return array|\Illuminate\Contracts\Support\Arrayable|\JsonSerializable
     */
    public function toArray($request)
    {
        $reservationable = $this->resource->reservationable;

        $passengerName = null;

        if ($reservationable) {
            if (method_exists($reservationable, 'passenger')) {
                $passengerName = optional($reservationable->passenger)->full_name
                    ?? optional($reservationable->passenger)->name;
            }

            // For wallet transactions the passenger relation lives directly on the model
            if (! $passengerName && $reservationable instanceof PassengerWalletTransactions) {
                $passengerName = optional($reservationable->passenger)->full_name
                    ?? optional($reservationable->passenger)->name;
            }
        }

        return [
            'id' => $this->id,
            'reservation_id' => optional($reservationable)->id,
            'tracking_code' => optional($reservationable)->tracking_code,
            'amount' => $this->amount,
            'gateway' => $this->gateway ?? 'mellat',
            'gateway_label' =>
            $this->gateway === 'sep'
                ? 'سامان'
                : ($this->gateway === 'sadad'
                    ? 'سداد'
                    : 'ملت'),
            'ref_id' => $this->ref_id,
            'sale_order_id' => $this->sale_order_id,
            'sale_reference_id' => $this->sale_reference_id,
            'passenger_name' => $passengerName,
            'state' => isset(ReservationOnlinePayment::STATES[$this->state]) ? ReservationOnlinePayment::STATES[$this->state] : '',
            'created_at' => $this->created_at,
            'created_at_shamsi' => $this->created_at ? Jalali::forge($this->created_at)->format('%Y/%m/%d %H:%M') : null,
        ];
    }
}
