<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TourReservation extends Model
{
    protected $fillable = [
        'passenger_id',
        'tour_id',
        'guests_count',
        'status',
        'tracking_code',
        'cancelled_at',
        'approved_at',
        'discount_id',
        'final_price',
        'payment_type',
        'sent_confirm_date_time',
        'confirm_date_time',
        'expire_confirm_date_time',
        'sent_payment_date_time',
        'payment_date_time',
        'expire_payment_date_time',
        
    ];

    protected $casts = [
        'cancelled_at' => 'datetime',
        'approved_at' => 'datetime',
        'sent_confirm_date_time' => 'datetime',
        'confirm_date_time' => 'datetime',
        'expire_confirm_date_time' => 'datetime',
        'sent_payment_date_time' => 'datetime',
        'payment_date_time' => 'datetime',
        'expire_payment_date_time' => 'datetime',
    ];

    public const STATUSES = [
        'draft'             => 'پیش‌نویس',
        'request_sent'      => 'درخواست ارسال‌شده',
        'awaiting_host'     => 'در انتظار برگزارکننده',
        'awaiting_payment'  => 'تأیید شده → در انتظار پرداخت',
        'rejected'          => 'رد شده',
        'paid'              => 'پرداخت‌شده → تأیید نهایی',
        'in_progress'       => 'در حال انجام',
        'completed'         => 'پایان‌یافته',
        'cancelled'         => 'لغو شده',
        'expired'           => 'منقضی‌شده',
        'refunded'          => 'برگشت وجه',
        'awaiting_installment_approval' => 'در انتظار تایید اقساط توسط ادمین',
        'awaiting_gateway' => 'در انتظار پرداخت آنلاین',


    ];
    public const PAYMENT_TYPES = [1=>'پرداخت آنلاین',2=>'کیف پول',3=>'اقساطی'];

public const LATE_ARRIVAL_STATES = [1=>'کیف پول',2=>'پرداخت آنلاین',3=>'اقساطی'];
    public function passenger(): BelongsTo
    {
        return $this->belongsTo(Passenger::class);
    }

    public function tour(): BelongsTo
    {
        return $this->belongsTo(Tour::class);
    }

    public function discount(): BelongsTo
    {
        return $this->belongsTo(Discount::class);
    }

    public function onlinePayment()
    {
        return $this->morphOne(ReservationOnlinePayment::class, 'reservationable');
    }
    public function installmentRequest()
    {
        return $this->hasOne(InstallmentRequest::class, 'reservation_id');
    }
    public function isPaid(): bool
    {
        return $this->status === 'paid';
    }

    public function isCancelled(): bool
    {
        return $this->status === 'cancelled';
    }
    public function guests()
    {
        return $this->hasMany(TourReservationGuest::class,'tour_reservation_id');
    }
}
