<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Chat extends Model
{
    protected $fillable = [
        'topic',
        'sender_type',
        'sender_id',
        'receiver_type',
        'receiver_id',
        'status',
        'initial_message',
        'audience_user_type',
        'gender',
        'send_to_all',
        'selected_receivers',
        'organization_structure_id'
    ];

    protected $casts = [
        'send_to_all' => 'boolean',
        'selected_receivers' => 'array',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // وضعیت‌های ممکن چت
    const STATUS_OPEN = 'open';
    const STATUS_CLOSED = 'closed';

    // انواع موضوعات
    const TOPIC_RESERVATION_STATUS = 'reservation_status';
    const TOPIC_FINANCIAL = 'financial';
    const TOPIC_BUG_REPORT = 'bug_report';
    const TOPIC_DATA_CORRECTION = 'data_correction';
    const TOPIC_OTHER = 'other';
    public const TOPICS = [
        'reservation_status' => 'بررسی وضعیت رزرو',
        'financial'          => 'مالی',
        'bug_report'         => 'گزارش خطا',
        'data_correction'    => 'اصلاح اطلاعات',
        'other'              => 'سایر موارد',
        'delete_account'   => 'حذف حساب کاربری', // 🔹 جدید
    ];
    /**
     * رابطه با پیام‌ها
     */
    public function messages(): HasMany
    {
        return $this->hasMany(ChatMessage::class);
    }
    public function lastMessage()
    {
        return $this->latestMessage();
    }

    /**
     * آخرین پیام چت
     */
    public function latestMessage()
    {
        return $this->hasOne(ChatMessage::class)->latest();
    }

    /**
     * پیام‌های خوانده نشده
     */
    public function unreadMessages(): HasMany
    {
        return $this->hasMany(ChatMessage::class)->where('is_read', false);
    }

    /**
     * بررسی باز بودن چت
     */
    public function isOpen(): bool
    {
        return $this->status === self::STATUS_OPEN;
    }

    /**
     * بررسی بسته بودن چت
     */
    public function isClosed(): bool
    {
        return $this->status === self::STATUS_CLOSED;
    }

    /**
     * بستن چت
     */
    public function markAsClosed(): bool
    {
        return $this->update(['status' => self::STATUS_CLOSED]);
    }

    /**
     * باز کردن چت
     */
    public function markAsOpen(): bool
    {
        return $this->update(['status' => self::STATUS_OPEN]);
    }

    /**
     * افزودن پیام جدید به چت
     */
    public function addMessage(string $message, string $senderType, int $senderId = null): ChatMessage
    {
        return $this->messages()->create([
            'message'     => $message,
            'sender_type' => $senderType,
            'sender_id'   => $senderId,
        ]);
    }

    /**
     * تعداد پیام‌های خوانده نشده
     */
    public function unreadCount(): int
    {
        return $this->unreadMessages()->count();
    }

    /**
     * scope برای چت‌های باز
     */
    public function scopeOpen($query)
    {
        return $query->where('status', self::STATUS_OPEN);
    }
    public function senderPassenger()
    {
        return $this->belongsTo(\App\Models\Passenger::class, 'sender_id')
            ->whereIn('type', ['traveler', 'boombaan', 'tour_leader']);
    }

    /**
     * scope برای چت‌های بسته
     */
    public function scopeClosed($query)
    {
        return $query->where('status', self::STATUS_CLOSED);
    }

    /**
     * scope برای چت‌های یک موضوع خاص
     */
    public function scopeByTopic($query, string $topic)
    {
        return $query->where('topic', $topic);
    }

    /**
     * دریافت متن قابل نمایش برای موضوع
     */
    public function getTopicLabelAttribute(): string
    {
        return match ($this->topic) {
            self::TOPIC_RESERVATION_STATUS => 'بررسی وضعیت رزرو',
            self::TOPIC_FINANCIAL         => 'مالی',
            self::TOPIC_BUG_REPORT        => 'گزارش خطا',
            self::TOPIC_DATA_CORRECTION   => 'اصلاح اطلاعات',
            self::TOPIC_OTHER             => 'سایر موارد',
            default                       => $this->topic,
        };
    }

    /**
     * دریافت متن قابل نمایش برای وضعیت
     */
    public function getStatusLabelAttribute(): string
    {
        return $this->status === self::STATUS_OPEN ? 'باز' : 'بسته';
    }
}
