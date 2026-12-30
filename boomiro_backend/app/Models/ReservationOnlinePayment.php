<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ReservationOnlinePayment extends Model
{
    use HasFactory;

    protected $fillable = [
        'reservationable_id',
        'reservationable_type',
        'gateway',
        'ref_id',
        'authority',
        'sale_order_id',
        'sale_reference_id',
        'amount',
        'additional_data',
        'payer_id',
        'state',
        'complete',
        'compeleted_at',
        'verify',
        'verified_at',
        'settled',
        'settle_response_code',
        'settled_at',
    ];

    protected $casts = [
        'complete' => 'boolean',
        'verify' => 'boolean',
        'settled' => 'boolean',
        'compeleted_at' => 'datetime',
        'verified_at' => 'datetime',
        'settled_at' => 'datetime',
        'sale_order_id' => 'integer',
        'sale_reference_id' => 'integer',
    ];

    public const STATES = [
        '100' => 'پرداخت موفق',
        '-100' => 'پرداخت ناموفق',
        '1' => 'ثبت اولیه درخواست',
        '2' => 'ورود به درگاه پرداخت',
        '3' => 'ورود به درگاه پرداخت',
    ];

    /* protected static function newFactory()
    {
        return \Modules\Residences\Database\factories\FacilityFactory::new();
    } */

    public function reservationable()
    {
        return $this->morphTo('reservationable');
    }

    protected function amount(): Attribute
    {
        return Attribute::make(
            get: fn(?int $value): ?int => is_null($value) ? null : intdiv((int) $value, 10),
        );
    }
}
