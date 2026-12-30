<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Review extends Model
{
    protected $fillable = [
        'passenger_id',
        'message',
        'accuracy',
        'cleanliness',
        'communication',
        'value',
        'overall_rating',
        'admin_reply',
        'is_anonymous',
        'is_approved',
        'status',
        'approved_at',
        'rejected_at'
    ];

    // وضعیت‌های ممکن برای نظرات
    const STATUS_PENDING = 'pending';
    const STATUS_APPROVED = 'approved';
    const STATUS_REJECTED = 'rejected';

    protected $casts = [
        'approved_at' => 'datetime',
        'rejected_at' => 'datetime',
    ];

    public function passenger()
    {
        return $this->belongsTo(Passenger::class);
    }

    public function reviewable()
    {
        return $this->morphTo();
    }
    public function images()
    {
        return $this->hasMany(ReviewImage::class);
    }

    /**
     * تعیین وضعیت نظر بر اساس فیلد status یا is_approved
     */
    public function getStatusAttribute($value)
    {
        // اگر فیلد status موجود باشد، از آن استفاده کن
        if ($value) {
            return $value;
        }
        
        // در غیر این صورت از is_approved استفاده کن (برای سازگاری با داده‌های قدیمی)
        if ($this->attributes['is_approved'] === 1) {
            return self::STATUS_APPROVED;
        } elseif ($this->attributes['is_approved'] === 0) {
            return self::STATUS_PENDING;
        }
        
        return self::STATUS_PENDING;
    }

    /**
     * دریافت برچسب فارسی وضعیت
     */
    public function getStatusLabelAttribute()
    {
        switch ($this->status) {
            case self::STATUS_APPROVED:
                return 'تأیید شده';
            case self::STATUS_REJECTED:
                return 'رد شده';
            case self::STATUS_PENDING:
            default:
                return 'در انتظار تأیید';
        }
    }

    /**
     * تأیید نظر
     */
    public function approve()
    {
        $this->update([
            'status' => self::STATUS_APPROVED,
            'is_approved' => true,
            'approved_at' => now(),
            'rejected_at' => null
        ]);
    }

    /**
     * رد نظر
     */
    public function reject()
    {
        $this->update([
            'status' => self::STATUS_REJECTED,
            'is_approved' => false,
            'rejected_at' => now(),
            'approved_at' => null
        ]);
    }

    /**
     * بازگشت به حالت انتظار
     */
    public function setPending()
    {
        $this->update([
            'status' => self::STATUS_PENDING,
            'is_approved' => false,
            'approved_at' => null,
            'rejected_at' => null
        ]);
    }

    /**
     * بررسی اینکه آیا نظر تأیید شده است
     */
    public function isApproved()
    {
        return $this->status === self::STATUS_APPROVED;
    }

    /**
     * بررسی اینکه آیا نظر رد شده است
     */
    public function isRejected()
    {
        return $this->status === self::STATUS_REJECTED;
    }

    /**
     * بررسی اینکه آیا نظر در انتظار است
     */
    public function isPending()
    {
        return $this->status === self::STATUS_PENDING;
    }
}
