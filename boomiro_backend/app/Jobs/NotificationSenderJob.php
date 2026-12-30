<?php

namespace App\Jobs;

use App\Models\SmsTemplate;
use App\Services\NotificationRecipientResolver;
use Filament\Notifications\Notification as FilamentNotification;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Log;
use Kavenegar\Laravel\Facade as Kavenegar;

class NotificationSenderJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public function __construct(public array $form) {}

    public function handle(NotificationRecipientResolver $resolver): void
    {
        $form = $this->form;

        $message = $form['message'] ?? $form['massage'] ?? null;

        if (blank($message) && filled($form['sms_template_id'] ?? null)) {
            $template = SmsTemplate::query()
                ->whereKey($form['sms_template_id'])
                ->where('is_active', true)
                ->first();

            if ($template !== null) {
                $form['message'] = $template->message;
                $message = $template->message;
            }
        }

        $passengers = $resolver->resolvePassengers($form);
        $users = $resolver->resolveUsers($form);

        if (! empty($form['sms'])) {
            $recipients = $passengers
                ->merge($users)
                ->unique(fn ($recipient) => $recipient->mobile ?? null)
                ->filter(fn ($recipient) => filled($recipient->mobile));

            $this->sendBulkSms($recipients, $form);
        }

        if (! empty($form['filament'])) {
            $this->sendFilamentNotifications($users, $passengers, $form['message'] ?? $message ?? '');
        }
    }

    /**
     * برای دیباگ نوتیف سامانه: موقتاً dd زیر را فعال کنید و یک پیام با گزینه «سامانه» ارسال کنید.
     * دلیل احتمالی عدم نمایش: نوتیف Filament با ShouldQueue در صف قرار می‌گیرد؛ اگر queue:work اجرا نشود ذخیره نمی‌شود.
     * رفع: از notifyNow استفاده شده تا بدون صف بلافاصله در دیتابیس ذخیره شود.
     */
    public function ddFilamentDebug(array $form, Collection $users, Collection $passengers, string $message): void
    {
        $recipients = $users->merge($passengers);
        $firstUser = $users->first();
        $notificationsCountBefore = $firstUser ? \Illuminate\Support\Facades\DB::table('notifications')
            ->where('notifiable_type', \App\Models\User::class)
            ->where('notifiable_id', $firstUser->id)
            ->count() : 0;

        dd([
            'دلیل_بررسی' => 'نوتیف سامانه (فیلامنت) نمیاد؟',
            'form_filament_مقدار' => $form['filament'] ?? 'ندارد',
            'form_filament_empty' => empty($form['filament']),
            'تعداد_users' => $users->count(),
            'تعداد_passengers' => $passengers->count(),
            'تعداد_کل_دریافت_کنندگان' => $recipients->count(),
            'لیست_user_ids' => $users->pluck('id')->all(),
            'لیست_passenger_ids' => $passengers->pluck('id')->all(),
            'پیام_خالی؟' => blank($message),
            'تعداد_نوتیف_قبل_ارسال_برای_اولین_یوزر' => $notificationsCountBefore,
            'نکته' => 'اگر form_filament خالی است یعنی تoggle سامانه در فرم ارسال نشده. اگر تعداد کاربران 0 است یعنی کاربر سامانه انتخاب نشده. اگر نوتیف بعد از ارسال هم زیاد نشد یعنی نوتیف در صف مانده (از notifyNow استفاده کنید).',
        ]);
    }

    protected function sendBulkSms(Collection $recipients, array $form): void
    {
        $message = $form['message'] ?? $form['massage'] ?? null;

        if (blank($message)) {
            return;
        }

        // Ensure recipients are unique by mobile number and have valid mobile
        $recipients = $recipients
            ->filter(fn ($recipient) => filled($recipient->mobile))
            ->unique(fn ($recipient) => $recipient->mobile);

        if ($recipients->isEmpty()) {
            return;
        }

        $senderNumbers = $form['sender'] ?? '2000100030050';
        $date = $form['date'] ?? null;
        $type = $form['type'] ?? null;
        $localMessageIds = $form['localmessageids'] ?? null;

        $chunks = $recipients->chunk(200);

        foreach ($chunks as $chunkIndex => $chunk) {
            $senders = $this->normalizeArrayPayload($senderNumbers, $chunk->count(), '2000100030050');
            $receptors = $chunk->pluck('mobile')->values()->all();
            $messages = array_fill(0, count($receptors), $message);
            $types = $this->normalizeOptionalArrayPayload($type, $chunk->count());
            $localIds = $this->normalizeOptionalArrayPayload($localMessageIds, $chunk->count());

            try {
                Kavenegar::SendArray(
                    $senders,
                    $receptors,
                    $messages,
                    $date,
                    $types,
                    $localIds
                );
            } catch (\Kavenegar\Exceptions\ApiException|\Kavenegar\Exceptions\HttpException $exception) {
                Log::error('Bulk SMS send failed.', [
                    'chunk' => $chunkIndex,
                    'message' => $exception->getMessage(),
                ]);
            }
        }
    }

    protected function normalizeArrayPayload(mixed $value, int $count, ?string $fallback = null): array
    {
        $values = array_values(is_array($value) ? $value : array_filter([$value]));

        if (empty($values) && $fallback !== null) {
            $values = [$fallback];
        }

        if (empty($values)) {
            return array_fill(0, $count, null);
        }

        if (count($values) >= $count) {
            return array_slice($values, 0, $count);
        }

        return array_merge(
            $values,
            array_fill(0, $count - count($values), $values[0])
        );
    }

    protected function normalizeOptionalArrayPayload(mixed $value, int $count): ?array
    {
        if (blank($value)) {
            return null;
        }

        $values = array_values(is_array($value) ? $value : [$value]);

        if (count($values) >= $count) {
            return array_slice($values, 0, $count);
        }

        return array_merge(
            $values,
            array_fill(0, $count - count($values), $values[0])
        );
    }

    protected function sendFilamentNotifications(Collection $users, Collection $passengers, string $message): void
    {
        if (blank($message)) {
            return;
        }

        $recipients = $users->merge($passengers);

        // برای دیباگ: خط زیر را موقتاً از comment درآورید تا ببینید چرا نوتیف نمی‌آید
        // $this->ddFilamentDebug($this->form, $users, $passengers, $message);

        $notification = FilamentNotification::make()
            ->title('پیام جدید')
            ->body($message)
            ->success()
            ->icon('heroicon-o-bell')
            ->toDatabase();

        foreach ($recipients as $notifiable) {
            // ارسال فوری بدون صف تا بلافاصله در دیتابیس ذخیره شود (در غیر این صورت با ShouldQueue در صف می‌ماند)
            $notifiable->notifyNow($notification);
        }
    }
}
