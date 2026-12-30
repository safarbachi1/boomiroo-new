<?php

namespace App\Filament\Resources\ChatResource\Pages;

use App\Filament\Resources\ChatResource;
use App\Models\Chat;
use App\Models\ChatMessage;
use App\Models\Message;
use Filament\Resources\Pages\ViewRecord;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Form;
use Filament\Forms\Concerns\InteractsWithForms;
use Filament\Forms\Contracts\HasForms;
use Filament\Notifications\Notification;
use Illuminate\Support\Facades\Auth;
use Livewire\Attributes\On;


class ViewChat extends ViewRecord implements HasForms
{
    use InteractsWithForms;

    protected static string $resource = ChatResource::class;
    protected static string $view = 'filament.resources.chat-resource.pages.view-chat';
    public string $comment = '';
    public $messageFile = null;
    public $messageFiles = []; // اگر بخواهید چند فایل آپلود شود
    public $messageFilePreview = null;
    public bool $canSend = false;
    public bool $showEmojiPicker = false;

public function updatedComment()
{
    $this->updateCanSend();
}
public function updatedMessageFile()
{
    if ($this->messageFile) {
        $extension = strtolower($this->messageFile->getClientOriginalExtension());

        if (in_array($extension, ['jpg', 'jpeg', 'png', 'gif', 'webp'])) {
            $this->messageFilePreview = $this->messageFile->temporaryUrl();
        } else {
            $this->messageFilePreview = null; // چون عکس نیست
        }
    }

    $this->updateCanSend();
}

public function canSendMessage(): bool
    {
        return !empty(trim($this->comment)) || $this->messageFile;
    }
    public function getCanSendProperty(): bool
{
    return !empty(trim($this->comment)) || $this->messageFile;
}

protected function updateCanSend()
{
    $this->canSend = trim($this->comment) !== '' || $this->messageFile !== null;
}

public function removeFile()
{
    $this->messageFile = null;
    $this->messageFilePreview = null;
    $this->updateCanSend();
}

public function toggleEmojiPicker()
{
    $this->showEmojiPicker = !$this->showEmojiPicker;
}

public function addEmoji($emoji)
{
    $this->comment .= $emoji;
    $this->updateCanSend();
}

public function sendMessage()
{
    if (!$this->canSend) return;

    // ذخیره پیام و فایل‌ها
    $message = $this->record->messages()->create([
        'user_id' => auth()->id(),
        'user_type' => 'admin', // یا متغیر مربوط به نوع کاربر
        'message' => $this->comment,
        'file_path' => $this->messageFile ? $this->messageFile->store('messages') : null,
    ]);

    // ریست فرم
    $this->comment = '';
    $this->removeFile();
    $this->showEmojiPicker = false;
    $this->updateCanSend();

}




    public ?array $messageData = [];
    public function getFormStatePath(): string
    {
        return parent::getFormStatePath();
    }
    // فرم را با getFormSchema تعریف می‌کنیم
    protected function getFormSchema(): array
    {
        return [
            Textarea::make('new_message')
                ->label('پیام جدید')
                ->rows(3)
                ->placeholder('پیام خود را بنویسید...')
                ->required(),
        ];
    }

    // public function sendMessage()
    // {
    //     $data = $this->form->getState();

    //     $filePath = null;
    //     if ($this->messageFile) {
    //         $filePath = $this->messageFile->store('chat_files', 'public');
    //     }

    //     ChatMessage::create([
    //         'chat_id' => $this->record->id,
    //         'message' => $data['new_message'] ?? '',
    //         'user_type' => 'admin',
    //         'user_id' => auth()->id(),
    //         'file_path' => $filePath,
    //         'created_at' => now(),
    //     ]);

    //     $this->form->fill(['new_message' => '']);
    //     $this->messageFile = null;

    //     $this->redirect(request()->header('Referer'));


    //     Notification::make()
    //         ->title('موفق')
    //         ->body('پیام شما ارسال شد.')
    //         ->success()
    //         ->send();
    // }
    protected function getHeaderActions(): array
    {
        return [
            \Filament\Actions\Action::make('toggle_status')
                ->label($this->record->status === 'open' ? 'بستن گفتگو' : 'بازکردن گفتگو')
                ->icon($this->record->status === 'open' ? 'heroicon-s-x-circle' : 'heroicon-s-check-circle')
                ->color($this->record->status === 'open' ? 'danger' : 'success')
                ->action(fn() => $this->record->status === 'open' ? $this->closeChat() : $this->openChat()),

            \Filament\Actions\Action::make('back')
                ->label('بازگشت')
                ->icon('heroicon-s-arrow-right')
                ->url(static::getResource()::getUrl('index'))
                ->color('gray'),
        ];
    }
    public function closeChat(): void
    {
        $this->record->update(['status' => 'closed']);

        Notification::make()
            ->title('گفتگو بسته شد')
            ->success()
            ->send();
    }
    // public function updatedMessageFile()
    // {
    //     if ($this->messageFile) {
    //         // بررسی اینکه تصویر است یا خیر
    //         if (str_contains($this->messageFile->getMimeType(), 'image')) {
    //             $this->messageFilePreview = $this->messageFile->temporaryUrl();
    //         } else {
    //             $this->messageFilePreview = null; // یا یک آیکون generic برای فایل
    //         }
    //     } else {
    //         $this->messageFilePreview = null;
    //     }
    // }

    public function openChat(): void
    {
        $this->record->update(['status' => 'open']);

        Notification::make()
            ->title('گفتگو باز شد')
            ->success()
            ->send();
    }
    protected function getViewData(): array
    {
        // آماده‌سازی counterpart
        $counterpart = null;

        // تشخیص طرف مقابل واقعی (اگر گیرنده ادمین است، طرف مقابل همان فرستنده است)
        if ($this->record->receiver_type === 'admin' && $this->record->sender_type !== 'admin') {
            $counterpartType = $this->record->sender_type;
            $counterpartId = $this->record->sender_id;
        } else {
            $counterpartType = $this->record->receiver_type;
            $counterpartId = $this->record->receiver_id;
        }

        $roleLabel = match ($counterpartType) {
            'traveler' => 'مسافر',
            'boombaan' => 'بومبان',
            'tour_leader' => 'تور لیدر',
            'head' => 'سرشاخه',
            'admin' => 'ادمین',
            default => $counterpartType,
        };

        if (in_array($counterpartType, ['traveler', 'boombaan', 'tour_leader'])) {
            $counter = \App\Models\Passenger::find($counterpartId);
            $fullName = $counter?->full_name ?: \App\Models\User::find($counterpartId)?->name;
            $counterpart = [
                'id' => $counter?->id,
                'type' => $counterpartType,
                'full_name' => $fullName ? "{$fullName} ({$roleLabel})" : $roleLabel,
                'avatar' => $counter && $counter->avatar ? asset($counter->avatar) : asset('images/default-avatar.png'),
            ];
        } else {
            $counter = \App\Models\User::find($counterpartId);
            $fullName = $counter?->name ?: \App\Models\Passenger::find($counterpartId)?->full_name;
            $counterpart = [
                'id' => $counter?->id,
                'type' => $counterpartType,
                'full_name' => $fullName ? "{$fullName} ({$roleLabel})" : $roleLabel,
                'avatar' => asset('images/admin-avatar.png'),
            ];
        }

        $currentUserId = Auth::id();

        // پیام‌ها را با ترتیب درست دریافت می‌کنیم
        $messages = $this->record->messages()
            ->orderBy('created_at', 'asc')
            ->get()
            ->map(function ($message) use ($currentUserId) {
                if ($message->user_type === 'admin') {
                    $sender = \App\Models\User::find($message->user_id)
                        ?? \App\Models\User::where('role', \App\Enums\RoleEnum::SUPER_ADMIN)->first();
                    $message->sender_name = $sender?->name ? "{$sender->name} (ادمین)" : 'ادمین';
                    $message->sender_avatar = $sender?->avatar_url
                        ? asset('storage/' . $sender->avatar_url)
                        : asset('images/admin-avatar.png');
                } else {
                    $passenger = \App\Models\Passenger::find($message->user_id);
                    $user = $passenger ? null : \App\Models\User::find($message->user_id);
                    $msgRole = match ($message->user_type) {
                        'traveler' => 'مسافر',
                        'boombaan' => 'بومبان',
                        'tour_leader' => 'تور لیدر',
                        'head' => 'سرشاخه',
                        default => 'کاربر',
                    };
                    $name = $passenger?->full_name ?: $user?->name;
                    $message->sender_name = filled($name) ? "{$name} ({$msgRole})" : $msgRole;
                    $message->sender_avatar = $passenger && $passenger->avatar
                        ? asset($passenger->avatar)
                        : ($user?->avatar_url ? asset('storage/' . $user->avatar_url) : asset('images/default-avatar.png'));
                }

                // تعیین سمت پیام بر اساس کاربر فعلی
                $message->isSentByCurrentUser = ($message->user_type === 'admin') || ($message->user_id === $currentUserId);

                return $message;
            });

        // داده‌های Blade
        return [
            'messages' => $messages,
            'chat' => $this->record,
            'counterpart' => $counterpart,
            'currentUserId' => $currentUserId,
        ];
    }
}
