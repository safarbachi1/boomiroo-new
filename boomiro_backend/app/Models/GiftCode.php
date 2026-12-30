<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Carbon\Carbon;

class GiftCode extends Model
{
    protected $fillable = [
        'code',
        'amount',
        'description',
        'expires_at',
        'max_uses',
        'used_count',
        'is_active',
        'created_by',
        'user_type_restriction',
        'min_wallet_amount',
        'max_wallet_amount'
    ];

    protected $casts = [
        'expires_at' => 'datetime',
        'is_active' => 'boolean',
        'amount' => 'integer',
        'max_uses' => 'integer',
        'used_count' => 'integer',
        'min_wallet_amount' => 'integer',
        'max_wallet_amount' => 'integer',
    ];

    // محدودیت‌های نوع کاربر
    const USER_TYPE_ALL = 'all';
    const USER_TYPE_TRAVELER = 'traveler';
    const USER_TYPE_BOOMBAAN = 'boombaan';
    const USER_TYPE_TOUR_LEADER = 'tour_leader';

    public const USER_TYPE_RESTRICTIONS = [
        self::USER_TYPE_ALL => 'همه کاربران',
        self::USER_TYPE_TRAVELER => 'فقط مسافران',
        self::USER_TYPE_BOOMBAAN => 'فقط بومبان‌ها',
        self::USER_TYPE_TOUR_LEADER => 'فقط تور لیدرها',
    ];

    /**
     * رابطه با استفاده‌های کد هدیه
     */
    public function usages(): HasMany
    {
        return $this->hasMany(GiftCodeUsage::class);
    }

    /**
     * بررسی اعتبار کد هدیه
     */
    public function isValid(): bool
    {
        // بررسی فعال بودن
        if (!$this->is_active) {
            return false;
        }

        // بررسی انقضا
        if ($this->expires_at && $this->expires_at->isPast()) {
            return false;
        }

        // بررسی تعداد استفاده
        if ($this->max_uses && $this->used_count >= $this->max_uses) {
            return false;
        }

        return true;
    }

    /**
     * بررسی واجد شرایط بودن کاربر برای استفاده از کد
     */
    public function isEligibleForUser(Passenger $user): bool
    {
        // بررسی نوع کاربر
        if ($this->user_type_restriction !== self::USER_TYPE_ALL) {
            $userTypeMap = [
                self::USER_TYPE_TRAVELER => Passenger::TYPE_TRAVELER,
                self::USER_TYPE_BOOMBAAN => Passenger::TYPE_BOOMBAAN,
                self::USER_TYPE_TOUR_LEADER => Passenger::TYPE_TOUR_LEADER,
            ];

            if (!isset($userTypeMap[$this->user_type_restriction]) || 
                $user->type !== $userTypeMap[$this->user_type_restriction]) {
                return false;
            }
        }

        // بررسی محدودیت موجودی کیف پول
        if ($this->min_wallet_amount && $user->wallet_amount < $this->min_wallet_amount) {
            return false;
        }

        if ($this->max_wallet_amount && $user->wallet_amount > $this->max_wallet_amount) {
            return false;
        }

        return true;
    }

    /**
     * بررسی استفاده قبلی کاربر از این کد
     */
    public function hasBeenUsedByUser(Passenger $user): bool
    {
        return $this->usages()
            ->where('passenger_id', $user->id)
            ->exists();
    }

    /**
     * استفاده از کد هدیه
     */
    public function useByUser(Passenger $user): bool
    {
        if (!$this->isValid() || !$this->isEligibleForUser($user) || $this->hasBeenUsedByUser($user)) {
            return false;
        }

        // افزایش تعداد استفاده
        $this->increment('used_count');

        // ثبت استفاده
        $this->usages()->create([
            'passenger_id' => $user->id,
            'amount' => $this->amount,
            'used_at' => now(),
        ]);

        return true;
    }

    /**
     * تولید کد هدیه منحصر به فرد
     */
    public static function generateUniqueCode(int $length = 8): string
    {
        do {
            $code = strtoupper(substr(str_shuffle('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'), 0, $length));
        } while (self::where('code', $code)->exists());

        return $code;
    }

    /**
     * ایجاد کد هدیه جدید
     */
    public static function createGiftCode(array $data): self
    {
        $data['code'] = $data['code'] ?? self::generateUniqueCode();
        $data['used_count'] = 0;
        $data['is_active'] = $data['is_active'] ?? true;

        return self::create($data);
    }

    /**
     * جستجوی کد هدیه بر اساس کد
     */
    public static function findByCode(string $code): ?self
    {
        return self::where('code', strtoupper($code))->first();
    }

    /**
     * بررسی وضعیت کد هدیه
     */
    public function getStatusAttribute(): string
    {
        if (!$this->is_active) {
            return 'غیرفعال';
        }

        if ($this->expires_at && $this->expires_at->isPast()) {
            return 'منقضی شده';
        }

        if ($this->max_uses && $this->used_count >= $this->max_uses) {
            return 'تمام شده';
        }

        return 'فعال';
    }

    /**
     * تعداد استفاده باقی‌مانده
     */
    public function getRemainingUsesAttribute(): ?int
    {
        if (!$this->max_uses) {
            return null; // نامحدود
        }

        return max(0, $this->max_uses - $this->used_count);
    }
}
