<?php

namespace App\Enums;

enum AlertCategory: string
{
    case RESERVATION_STATUS = 'reservation_status';
    case CONVERSATION_RESPONSE = 'conversation_response';
    case ACCOMMODATION_PROGRESS = 'accommodation_progress';
    case ACCOMMODATION_APPROVAL = 'accommodation_approval';
    case TOUR_STATUS = 'tour_status';
    case PAYMENT_STATUS = 'payment_status';
    case SYSTEM_ANNOUNCEMENT = 'system_announcement';

    public function getLabel(): string
    {
        return match($this) {
            self::RESERVATION_STATUS => 'وضعیت رزرو',
            self::CONVERSATION_RESPONSE => 'پاسخ گفتگو',
            self::ACCOMMODATION_PROGRESS => 'پیشرفت ثبت اقامتگاه',
            self::ACCOMMODATION_APPROVAL => 'تایید/رد اقامتگاه',
            self::TOUR_STATUS => 'وضعیت تور',
            self::PAYMENT_STATUS => 'وضعیت پرداخت',
            self::SYSTEM_ANNOUNCEMENT => 'اعلان سیستم',
        };
    }

    public function getColor(): string
    {
        return match($this) {
            self::RESERVATION_STATUS => 'red',
            self::CONVERSATION_RESPONSE => 'blue',
            self::ACCOMMODATION_PROGRESS => 'yellow',
            self::ACCOMMODATION_APPROVAL => 'green',
            self::TOUR_STATUS => 'red',
            self::PAYMENT_STATUS => 'red',
            self::SYSTEM_ANNOUNCEMENT => 'blue',
        };
    }

    public function getColorClass(): string
    {
        return match($this) {
            self::RESERVATION_STATUS => 'text-red-600 bg-red-50 border-red-200',
            self::CONVERSATION_RESPONSE => 'text-blue-600 bg-blue-50 border-blue-200',
            self::ACCOMMODATION_PROGRESS => 'text-yellow-600 bg-yellow-50 border-yellow-200',
            self::ACCOMMODATION_APPROVAL => 'text-green-600 bg-green-50 border-green-200',
            self::TOUR_STATUS => 'text-red-600 bg-red-50 border-red-200',
            self::PAYMENT_STATUS => 'text-red-600 bg-red-50 border-red-200',
            self::SYSTEM_ANNOUNCEMENT => 'text-blue-600 bg-blue-50 border-blue-200',
        };
    }
    public function getIcon(): string
    {
        return match($this) {
            self::RESERVATION_STATUS => 'heroicon-o-calendar-days',
            self::CONVERSATION_RESPONSE => 'heroicon-o-chat-bubble-left-right',
            self::ACCOMMODATION_PROGRESS => 'heroicon-o-chart-bar',
            self::ACCOMMODATION_APPROVAL => 'heroicon-o-check-circle',
            self::TOUR_STATUS => 'heroicon-o-map',
            self::PAYMENT_STATUS => 'heroicon-o-credit-card',
            self::SYSTEM_ANNOUNCEMENT => 'heroicon-o-megaphone',
        };
    }
}
