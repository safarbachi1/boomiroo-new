<?php

namespace App\Notifications;
use Filament\Notifications\Notification;
use Illuminate\Notifications\Notification as BaseNotification;
use Illuminate\Bus\Queueable;

class UserMessageNotification extends BaseNotification
{
    use Queueable;

    public $message;

    public function __construct($message)
    {
        $this->message = $message;
    }

    public function via($notifiable): array
    {
        return ['database']; // برای اعلان در پنل
    }

    public function toDatabase($notifiable): array
    {
        return [
            'title' => 'پیام جدید',
            'message' => $this->message,
            'icon' => 'heroicon-o-bell', // یا هر آیکنی که دوست داری
        ];
    }

    // مخصوص Filament
    public function toFilamentNotification(): \Filament\Notifications\Notification
    {
        return Notification::make()
            ->title('پیام جدید از کاربر')
            ->body($this->message)
            ->success(); // می‌تونی error, info, warning هم بزاری
    }
}
