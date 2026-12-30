<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Auth;

class SmsTemplate extends Model
{
    /** @use HasFactory<\Database\Factories\SmsTemplateFactory> */
    use HasFactory;

    public const TYPE_WELCOME = 'welcome';
    public const TYPE_REMINDER = 'reminder';
    public const TYPE_SERVICE_OFFER = 'service_offer';
    public const TYPE_EMERGENCY = 'emergency';

    public const TYPES = [
        self::TYPE_WELCOME => 'پیام خوش‌آمدگویی',
        self::TYPE_REMINDER => 'یادآور',
        self::TYPE_SERVICE_OFFER => 'پیشنهاد خدمات',
        self::TYPE_EMERGENCY => 'اطلاع‌رسانی اضطراری',
    ];

    /**
     * @var array<int, string>
     */
    protected $fillable = [
        'title',
        'message',
        'type',
        'suggested_time',
        'is_active',
        'created_by',
    ];

    protected static function booted(): void
    {
        static::creating(function (self $template): void {
            if (blank($template->created_by)) {
                $template->created_by = Auth::id();
            }
        });
    }

    /**
     * @return array<string, string>
     */
    public static function typeOptions(): array
    {
        return self::TYPES;
    }

    protected function casts(): array
    {
        return [
            'is_active' => 'bool',
        ];
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
