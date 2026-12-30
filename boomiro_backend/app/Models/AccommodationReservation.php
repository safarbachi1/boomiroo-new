<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AccommodationReservation extends Model
{
    protected $fillable = [
        'passenger_id',
        'accommodation_id',
        'room_id',
        'checkin',
        'checkout',
        'guests_count',
        'is_instant',
        'status',
        'tracking_code',
        'cancelled_at',
        'approved_at',
        'discount_id',
        'final_price',
        'sent_confirm_date_time','confirm_date_time','expire_confirm_date_time','sent_payment_date_time','payment_date_time','expire_payment_date_time','late_arrival_state','late_arrival_time',
    ];

    protected $casts = [
        'is_instant' => 'boolean',
        'cancelled_at' => 'datetime',
        'approved_at' => 'datetime',
        'sent_confirm_date_time' => 'datetime',
        'confirm_date_time' => 'datetime',
        'expire_confirm_date_time' => 'datetime',
        'sent_payment_date_time' => 'datetime',
        'payment_date_time' => 'datetime',
        'expire_payment_date_time' => 'datetime',
        'late_arrival_time' => 'datetime',
        'checkin' => 'date',
        'checkout' => 'date',
    ];          
    public const STATUSES = [
        'draft'             => 'پیش‌نویس',
        'request_sent'      => 'درخواست ارسال‌شده',
        'awaiting_host'     => 'در انتظار میزبان',
        'awaiting_payment'  => 'تأیید شده → در انتظار پرداخت',          
        'rejected'          => 'رد شده توسط میزبان',
        'paid'              => 'پرداخت‌شده → تأیید نهایی',
        'in_progress'       => 'در حال انجام',
        'completed'         => 'پایان‌یافته',
        'cancelled'         => 'لغو شده',
        'expired'           => 'منقضی‌شده',
        'refunded'          => 'برگشت وجه',
        'awaiting_installment_approval' => 'در انتظار تایید اقساط توسط ادمین',

    ];
    public const PAYMENT_TYPES = [1=>'کیف پول',2=>'پرداخت آنلاین',3=>'اقساطی'];
    public function passenger(): BelongsTo
    {
        return $this->belongsTo(Passenger::class);
    }

    public function accommodation(): BelongsTo
    {
        return $this->belongsTo(Accommodation::class);
    }

    public function guests(): HasMany
    {
        return $this->hasMany(AccommodationReservationGuest::class, 'reservation_id');
    }

    public function discount(): BelongsTo
    {
        return $this->belongsTo(Discount::class);
    }

    public function onlinePayment()
    {
        return $this->morphOne(ReservationOnlinePayment::class, 'reservationable');
    }
    public function room()
    {
        return $this->belongsTo(Room::class);
    }
    public function isPaid(): bool
    {
        return $this->status === 'paid';
    }

    public function isCancelled(): bool
    {
        return $this->status === 'cancelled';
    }
    public function installmentRequest()
    {
        return $this->hasOne(InstallmentRequest::class, 'reservation_id');
    }


}
