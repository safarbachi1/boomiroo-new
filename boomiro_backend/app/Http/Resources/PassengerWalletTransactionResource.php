<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use App\Models\Reservation;
use App\Models\PassengerWalletTransactions;
use Ariaieboy\Jalali\Jalali;

class PassengerWalletTransactionResource extends JsonResource
{
    /**
     * Transform the resource collection into an array.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return array|\Illuminate\Contracts\Support\Arrayable|\JsonSerializable
     */
    public function toArray($request)
    {
      return [
      	'id'=>$this->id,
        'before_wallet'=>$this->before_wallet,
        'after_wallet'=>$this->after_wallet,
        'amount'=>$this->amount,
        'type'=>PassengerWalletTransactions::TYPES[$this->type],
        'state'=>$this->state && in_array($this->state, array_keys(PassengerWalletTransactions::STATES)) ? PassengerWalletTransactions::STATES[$this->state] : '',
        'section'=>$this->section && in_array($this->section, array_keys(PassengerWalletTransactions::SECTIONS)) ? PassengerWalletTransactions::SECTIONS[$this->section] : null,
        'section_code'=>$this->section,
        'created_at'=>$this->created_at,
        'created_at_shamsi'=>Jalali::forge($this->created_at)->format('%Y/%m/%d %H:i'),
      ];
    }
}
