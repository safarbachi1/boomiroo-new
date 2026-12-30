<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use IracodeCom\FilamentNotification\Notifications\Channels\AvanakSmsChannel;
use IracodeCom\FilamentNotification\Notifications\Channels\BaleChannel;
use IracodeCom\FilamentNotification\Notifications\Channels\FilamentChannel;
use IracodeCom\FilamentNotification\Notifications\Channels\SmsChannel;
use IracodeCom\FilamentNotification\Notifications\Channels\TelegramChannel;

class UserNotification extends Notification
{
    use Queueable;
    protected $message;
    /**
     * Create a new notification instance.
     */
    // public function __construct(
    //     protected string $message,
    //     protected bool   $bale = true,
    //     protected bool   $telegram = true,
    //     protected bool   $sms = true,
    //     protected bool   $filament = true,
    //     protected bool   $email = true,
    //     protected bool   $avanak = true
    // )
    // {
    // }
    public function __construct($message)
    {
        $this->message = $message;
    }

    public function via($notifiable)
    {
        return ['database']; // یعنی فقط داخل دیتابیس ثبت بشه
    }

    public function toDatabase($notifiable)
    {
        return [
            'title' => 'پیام جدید',
            'message' => $this->message,
            // 'url' => route('your.page.route'),
            'icon' => 'heroicon-o-bell',
        ];
    }
    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    // public function via( $notifiable )
    // {
    //     $channels = [];

    //     if ( $notifiable->email && $this->email )
    //     {
    //         $channels[] = 'mail';
    //     }

    //     if ( $notifiable->prefers_telegram && $this->telegram )
    //     {
    //         $channels[] = TelegramChannel::class;
    //     }

    //     if ( $notifiable->prefers_sms && $this->sms )
    //     {
    //         $channels[] = SmsChannel::class;
    //     }

    //     if ( $notifiable->prefers_sms && $this->avanak )
    //     {
    //         $channels[] = AvanakSmsChannel::class;
    //     }

    //     if ( $this->filament )
    //     {
    //         $channels[] = FilamentChannel::class;
    //     }

    //     if ( $notifiable->prefers_bale && $this->bale )
    //     {
    //         $channels[] = BaleChannel::class;
    //     }

    //     return $channels;
    // }


    public function toTelegram($notifiable)
    {
        return [
            'text' => $this->message,
        ];
    }

    public function toSms($notifiable)
    {
        return [
            'body'           => $this->message,
            'username'       => config('sms.config.avanak.username'),
            'password'       => config('sms.config.avanak.password'),
            'text'           => $this->message,
            'CallFromMobile' => ''
        ];
    }

    public function toBale($notifiable)
    {
        return [
            'text' => $this->message,
        ];
    }

    public function toFilament($notifiable)
    {
        return [
            'body' => $this->message,
        ];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->from('info@bohran-yar.ir', 'وزارت راه')
            ->subject('سیستم اطلاع رسانی')
            ->line($this->message)
        ;
    }
}
