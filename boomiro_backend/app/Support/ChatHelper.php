<?php

namespace App\Support;

use App\Models\Chat;
use App\Models\ChatMessage;
use App\Models\Message;
use App\Models\User;
use App\Models\Passenger;
use Ariaieboy\Jalali\Jalali;

class ChatHelper
{
    /**
     * ایجاد چت جدید
     */
    public static function createChat(array $data): Chat
    {
        $chat = Chat::create([
            'topic' => $data['topic'],
            'audience_user_type' => $data['audience_user_type'],
            'gender' => $data['gender'] ?? 'all',
            'send_to_all' => $data['send_to_all'] ?? true,
            'selected_receivers' => $data['selected_receivers'] ?? [],
            'status' => Chat::STATUS_OPEN,
            'sender_type' => 'admin',
            'sender_id' => auth()->id(),
        ]);

        // ایجاد پیام اولیه
        if (!empty($data['initial_message'])) {
            $chat->addMessage(
                $data['initial_message'],
                'admin',
                auth()->id()
            );
        }

        return $chat;
    }

    /**
     * دریافت لیست گیرندگان بر اساس نوع کاربر و جنسیت
     */
    public static function getReceivers(string $userType, string $gender = 'all'): array
    {
        if (str_starts_with($userType, 'passenger_')) {
            return self::getPassengerReceivers($userType, $gender);
        } else {
            return self::getUserReceivers($userType);
        }
    }

    /**
     * دریافت لیست مسافران
     */
    private static function getPassengerReceivers(string $type, string $gender): array
    {
        $map = [
            'passenger_traveler' => Passenger::TYPE_TRAVELER,
            'passenger_boombaan' => Passenger::TYPE_BOOMBAAN,
            'passenger_tour_leader' => Passenger::TYPE_TOUR_LEADER,
        ];

        $query = Passenger::query()
            ->where('type', $map[$type] ?? Passenger::TYPE_TRAVELER);

        if ($gender === 'female') {
            $query->where('gender', 0);
        } elseif ($gender === 'male') {
            $query->where('gender', 1);
        }

        return $query->limit(200)->pluck('full_name', 'id')->toArray();
    }

    /**
     * دریافت لیست کاربران
     */
    private static function getUserReceivers(string $type): array
    {
        $query = User::query();

        if ($type === 'head') {
            $query->role('head');
        } elseif ($type === 'super_admin') {
            $query->role('super_admin');
        } else {
            return [];
        }

        return $query->limit(200)->pluck('name', 'id')->toArray();
    }

    /**
     * دریافت نام نمایشی برای نوع فرستنده
     */
    public static function getSenderTypeLabel(string $senderType): string
    {
        return match ($senderType) {
            'traveler' => 'مسافر',
            'boombaan' => 'بومبان',
            'tour_leader' => 'تور لیدر',
            'admin' => 'ادمین',
            'head' => 'سرشاخه',
            'super_admin' => 'مدیر سیستم',
            default => $senderType,
        };
    }

    /**
     * دریافت نام نمایشی برای موضوع چت
     */
    public static function getTopicLabel(string $topic): string
    {
        return match ($topic) {
            Chat::TOPIC_RESERVATION_STATUS => 'بررسی وضعیت رزرو',
            Chat::TOPIC_FINANCIAL => 'مالی',
            Chat::TOPIC_BUG_REPORT => 'گزارش خطا',
            Chat::TOPIC_DATA_CORRECTION => 'اصلاح اطلاعات',
            Chat::TOPIC_OTHER => 'سایر موارد',
            default => $topic,
        };
    }

    /**
     * دریافت رنگ برای وضعیت چت
     */
    public static function getStatusColor(string $status): string
    {
        return match ($status) {
            Chat::STATUS_OPEN => 'warning',
            Chat::STATUS_CLOSED => 'success',
            default => 'gray',
        };
    }

    /**
     * دریافت آیکون برای موضوع چت
     */
    public static function getTopicIcon(string $topic): string
    {
        return match ($topic) {
            Chat::TOPIC_RESERVATION_STATUS => 'heroicon-s-calendar',
            Chat::TOPIC_FINANCIAL => 'heroicon-s-currency-dollar',
            Chat::TOPIC_BUG_REPORT => 'heroicon-s-bug-ant',
            Chat::TOPIC_DATA_CORRECTION => 'heroicon-s-pencil-square',
            Chat::TOPIC_OTHER => 'heroicon-s-chat-bubble-left-right',
            default => 'heroicon-s-chat-bubble-left-right',
        };
    }

    /**
     * آمار چت‌ها
     */
    public static function getChatStats(): array
    {
        return [
            'total' => Chat::count(),
            'open' => Chat::open()->count(),
            'closed' => Chat::closed()->count(),
            'today' => Chat::whereDate('created_at', today())->count(),
            'unread_messages' => ChatMessage::unread()->count(),
        ];
    }

    /**
     * تبدیل زمان به فرمت فارسی
     */
    public static function formatPersianTime(\Carbon\Carbon $dateTime): string
    {
        $persianMonths = [
            1 => 'فروردین', 2 => 'اردیبهشت', 3 => 'خرداد',
            4 => 'تیر', 5 => 'مرداد', 6 => 'شهریور',
            7 => 'مهر', 8 => 'آبان', 9 => 'آذر',
            10 => 'دی', 11 => 'بهمن', 12 => 'اسفند'
        ];

        $jDate = Jalali::fromCarbon($dateTime);
        $month = $persianMonths[$jDate->getMonth()];
        
        return $jDate->getDay() . ' ' . $month . ' ' . $jDate->getYear() . 
               ' ساعت ' . $dateTime->format('H:i');
    }

    /**
     * بررسی دسترسی کاربر به چت
     */
    public static function canUserAccessChat(Chat $chat, User $user = null): bool
    {
        $user = $user ?? auth()->user();
        
        if (!$user) {
            return false;
        }

        // ادمین‌ها و مدیران سیستم به همه چت‌ها دسترسی دارند
        if ($user->hasRole(['super_admin', 'admin'])) {
            return true;
        }

        // بررسی دسترسی بر اساس نوع کاربر
        if ($chat->sender_type === 'admin' && $chat->sender_id === $user->id) {
            return true;
        }

        return false;
    }

    /**
     * تمیز کردن متن پیام
     */
    public static function sanitizeMessage(string $message): string
    {
        // حذف تگ‌های HTML
        $message = strip_tags($message);
        
        // تمیز کردن فاصله‌های اضافی
        $message = trim(preg_replace('/\s+/', ' ', $message));
        
        return $message;
    }
}