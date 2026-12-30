<?php

namespace App\Filament\Resources\ChatResource\Pages;

use App\Filament\Resources\ChatResource;
use App\Models\Chat;
use App\Models\Passenger;
use App\Models\User;
use Filament\Forms;
use Filament\Notifications\Notification;
use Filament\Resources\Pages\CreateRecord;
use Illuminate\Support\Facades\Auth;

class CreateConversation extends CreateRecord
{
    protected static string $resource = ChatResource::class;

    protected function mutateFormDataBeforeCreate(array $data): array
    {
        // We won't create a Chat directly via default CreateRecord flow.
        // We'll handle creation in afterCreate() to support multiple receivers.
        return $data;
    }

    protected function handleRecordCreation(array $data): \Illuminate\Database\Eloquent\Model
    {
        $senderId = Auth::id();
        $user = Auth::user();
        $senderType = match ($user->role) {
            \App\Enums\RoleEnum::SUPER_ADMIN => 'admin',
            \App\Enums\RoleEnum::HEAD        => 'head',
            default                           => 'user', // یا 'passenger' بسته به منطق شما
        };
        $created = null;

        $topic = $data['topic'] ?? 'other';
        $initialMessage = $data['initial_message'] ?? null;
        $sendToAll = (bool)($data['send_to_all'] ?? false);
        $audienceType = $data['audience_user_type'] ?? 'passenger_traveler';
        $gender = $data['gender'] ?? 'all';
        $selected = $data['selected_receivers'] ?? [];

        $makeReceiverType = function (string $audienceType): string {
            return match ($audienceType) {
                'passenger_traveler' => 'traveler',
                'passenger_boombaan' => 'boombaan',
                'passenger_tour_leader' => 'tour_leader',
                'head' => 'head',
                'super_admin' => 'admin',
                default => 'traveler',
            };
        };

        $receiverType = $makeReceiverType($audienceType);

        $targets = collect();

        if ($sendToAll) {
            if (str_starts_with((string)$audienceType, 'passenger_')) {
                $map = [
                    'passenger_traveler'    => Passenger::TYPE_TRAVELER,
                    'passenger_boombaan'    => Passenger::TYPE_BOOMBAAN,
                    'passenger_tour_leader' => Passenger::TYPE_TOUR_LEADER,
                ];
                $q = Passenger::query()->where('type', $map[$audienceType] ?? Passenger::TYPE_TRAVELER);
                if ($gender === 'female') $q->where('gender', 0);
                if ($gender === 'male') $q->where('gender', 1);
                $targets = $q->pluck('id');
            } elseif (in_array($audienceType, ['admin', 'head'])) {
                $userQuery = \App\Models\User::query(); // استفاده از FQCN
            
                if ($audienceType === 'head') {
                    $userQuery->role('head'); // فیلتر با RoleEnum::HEAD در مدل User
                } elseif ($audienceType === 'admin') {
                    $userQuery->role('super_admin'); // فیلتر با RoleEnum::SUPER_ADMIN
                }
            
                $targets = $userQuery->pluck('id');
            }
            else {
                $targets = collect();
            }
        } else {
            $targets = collect($selected);
        }

        // Create at least one chat to satisfy return type
        $created = Chat::create([
            'sender_id' => $senderId,
            'sender_type' => $senderType,
            'receiver_id' => $targets->first() ?? 0,
            'receiver_type' => $receiverType,
            'reservation_id' => null,
            'topic' => $topic,
            'status' => 'open',
        ]);

        if (!empty($initialMessage)) {
            $created->messages()->create([
                'user_id' => $senderId,
                'user_type' => $senderType,
                'message' => $initialMessage,
            ]);
        }

        // For remaining targets, create additional chats
        $targets->skip(1)->each(function ($receiverId) use ($senderId, $senderType, $receiverType, $topic, $initialMessage) {
            $chat = Chat::create([
                'sender_id' => $senderId,
                'sender_type' => $senderType,
                'receiver_id' => $receiverId,
                'receiver_type' => $receiverType,
                'reservation_id' => null,
                'topic' => $topic,
                'status' => 'open',
            ]);
            if (!empty($initialMessage)) {
                $chat->messages()->create([
                    'user_id' => $senderId,
                    'user_type' => $senderType,
                    'message' => $initialMessage,
                ]);
            }
        });

        return $created;
    }

    protected function getCreatedNotification(): ?Notification
    {
        return Notification::make()
            ->title('گفتگو(ها) ایجاد شد')
            ->success();
    }
}
