<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Chat;
use App\Models\Passenger;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ChatController extends Controller
{
    /**
     * لیست چت‌ها
     */
     public function index(Request $request)
    {
        // Get type parameter to determine which chats to return
        $Type = $request->get('type'); // 'profile' or null (default)
        
        // Determine current actor (passenger with role or admin)
        $actor = $this->getCurrentActor();
        $actorId = $actor['id'];
        $actorType = $actor['type'];

        // Build base query
        $chatsQuery = Chat::with('lastMessage')
            ->where('topic', '!=', 'delete_account');

        // Get chats based on user type and chat type
        $chats = $this->getChatsForActor($chatsQuery, $actorId, $actorType, $Type);
        $transformed = $chats->map(function ($chat) use ($actorId, $actorType) {
            $isSender = ($chat->sender_id === $actorId && $chat->sender_type === $actorType);
            $counterpartId = $isSender ? $chat->receiver_id : $chat->sender_id;
            $counterpartType = $isSender ? $chat->receiver_type : $chat->sender_type;

            $counterpart = null;
            if (in_array($counterpartType, ['traveler', 'boombaan', 'tour_leader'])) {
                $counter = \App\Models\Passenger::find($counterpartId);
                $counterpart = [
                    'id' => $counter?->id,
                    'type' => $counterpartType,
                    'full_name' => $counter?->full_name,
                    'avatar' => $counter && $counter->avatar ? asset($counter->avatar) : null,
                ];
            } elseif ($counterpartType === 'admin') {
                $counter = \App\Models\User::find($counterpartId);
                $counterpart = [
                    'id' => $counter?->id,
                    'type' => $counterpartType,
                    'full_name' => $counter?->name,
                    'avatar' => null,
                ];
            }

            $data = $chat->toArray();
            $data['counterpart'] = $counterpart;
            $data['topic_fa'] = \App\Models\Chat::TOPICS[$chat->topic] ?? $chat->topic;
            return $data;
        });

        return response()->json($transformed);
    }

    /**
     * Get current authenticated actor
     */
    private function getCurrentActor(): array
    {
        if (auth()->guard('passengers_api')->check()) {
            $actor = auth()->guard('passengers_api')->user();
            $actorId = $actor->id;
            $actorType = match ($actor->type) {
                \App\Models\Passenger::TYPE_TRAVELER => 'traveler',
                \App\Models\Passenger::TYPE_BOOMBAAN => 'boombaan',
                \App\Models\Passenger::TYPE_TOUR_LEADER => 'tour_leader',
                default => 'unknown'
            };
        } else {
            $actorId = Auth::id();
            $actorType = 'admin';
        }

        return ['id' => $actorId, 'type' => $actorType];
    }

    /**
     * Get chats for specific actor based on their role and chat type
     */
    private function getChatsForActor($chatsQuery, int $actorId, string $actorType, ?string $chatType)
    {
        // Handle special case for traveler type parameter
        if ($chatType === 'traveler') {
            return $this->getPersonalChats($chatsQuery, $actorId, $actorType);
        }

        // Get both personal chats (reservation_id = null) and business chats
        $personalChats = $this->getPersonalChats($chatsQuery, $actorId, $actorType);
        $businessChats = $this->getBusinessChats($chatsQuery, $actorId, $actorType);

        // Merge and deduplicate chats
        return $personalChats->merge($businessChats)->unique('id');
    }

    /**
     * Get personal chats (where reservation_id is null)
     */
    private function getPersonalChats($chatsQuery, int $actorId, string $actorType)
    {
        return (clone $chatsQuery)
            ->whereNull('reservation_id')
            ->where(function ($query) use ($actorId, $actorType) {
                $query->where(function ($subQ) use ($actorId, $actorType) {
                    $subQ->where('sender_id', $actorId)->where('sender_type', $actorType);
                })->orWhere(function ($subQ) use ($actorId, $actorType) {
                    $subQ->where('receiver_id', $actorId)->where('receiver_type', $actorType);
                });
            })
            ->get();
    }

    /**
     * Get business chats (reservation-based) based on user role
     */
    private function getBusinessChats($chatsQuery, int $actorId, string $actorType)
    {
        $reservationIds = $this->getRelevantReservationIds($actorId, $actorType);
        
        if (empty($reservationIds)) {
            return collect();
        }

        return (clone $chatsQuery)
            ->whereIn('reservation_id', $reservationIds)
            ->get();
    }

    /**
     * Get relevant reservation IDs based on user role
     */
    private function getRelevantReservationIds(int $actorId, string $actorType): array
    {
        return match ($actorType) {
            'boombaan' => $this->getBoombaanReservationIds($actorId),
            'tour_leader' => $this->getTourLeaderReservationIds($actorId),
            default => []
        };
    }

    /**
     * Get reservation IDs for Boombaan users
     */
    private function getBoombaanReservationIds(int $actorId): array
    {
        $accommodationIds = \App\Models\Accommodation::where('boombaan_id', $actorId)
            ->pluck('id')
            ->toArray();

        if (empty($accommodationIds)) {
            return [];
        }

        return \App\Models\AccommodationReservation::whereIn('accommodation_id', $accommodationIds)
            ->pluck('id')
            ->toArray();
    }

    /**
     * Get reservation IDs for TourLeader users
     */
    private function getTourLeaderReservationIds(int $actorId): array
    {
        $tourIds = \App\Models\Tour::where('tour_leader_id', $actorId)
            ->pluck('id')
            ->toArray();

        if (empty($tourIds)) {
            return [];
        }

        return \App\Models\TourReservation::whereIn('tour_id', $tourIds)
            ->pluck('id')
            ->toArray();
    }
    /**
     * ایجاد یا ذخیره پیام جدید
     */
    public function store(Request $request)
    {
        $request->validate([
            'receiver_id' => 'required|integer',
            'receiver_type' => 'required|string|in:traveler,boombaan,admin,tour_leader',
            'message' => 'nullable|string',
            'reservation_id' => 'nullable|integer',
            'topic' => 'required|string|in:' . implode(',', array_keys(Chat::TOPICS)),
        ]);

        // تعیین فرستنده
        if (auth()->guard('passengers_api')->check()) {
            $actor = auth()->guard('passengers_api')->user();
            $senderId = $actor->id;
            $senderType = match ($actor->type) {
                Passenger::TYPE_TRAVELER => 'traveler',
                Passenger::TYPE_BOOMBAAN => 'boombaan',
                Passenger::TYPE_TOUR_LEADER => 'tour_leader',
                default => 'unknown',
            };
        } else {
            $senderId = Auth::id();
            $senderType = 'admin';
        }

        // ایجاد یا پیدا کردن چت
        $chat = Chat::firstOrCreate([
            'sender_id' => $senderId,
            'sender_type' => $senderType,
            'receiver_id' => $request->receiver_id,
            'receiver_type' => $request->receiver_type,
            'reservation_id' => $request->reservation_id,
            'topic' => $request->topic,
        ]);

        // ذخیره اولین پیام
        if ($request->filled('message')) {
            $chat->messages()->create([
                'user_id' => $senderId,
                'user_type' => $senderType,
                'message' => $request->message,
            ]);
        }

        return response()->json($chat->load('messages'));
    }

    /**
     * مشاهده یک چت خاص
     */
    public function show(Chat $chat)
    {
        $chat->load('messages');
         $chat->messages->each(function ($message) {
            if ($message->file_path) {
                $message->file_path = asset('storage/' . $message->file_path);
            }
        });
        // اگر موضوع حذف حساب کاربری است، پیام جایگزین بده
        if ($chat->topic === 'delete_account') {
            $data = [
                'id' => $chat->id,
                'topic' => $chat->topic,
                'status' => $chat->status,
                'counterpart' => null,
                'messages' => [
                    ['message' => 'در حال بررسی توسط مدیر سایت']
                ],
                'created_at' => $chat->created_at,
            ];
            return response()->json($data);
        }

        // پیدا کردن actor جاری
        if (auth()->guard('passengers_api')->check()) {
            $actor = auth()->guard('passengers_api')->user();
            $actorId = $actor->id;
            $actorType = match ($actor->type) {
                Passenger::TYPE_TRAVELER => 'traveler',
                Passenger::TYPE_BOOMBAAN => 'boombaan',
                Passenger::TYPE_TOUR_LEADER => 'tour_leader',
                default => 'unknown',
            };
        } else {
            $actorId = Auth::id();
            $actorType = 'admin';
        }

        // طرف مقابل
        $isSender = ($chat->sender_id === $actorId && $chat->sender_type === $actorType);
        $counterpartId = $isSender ? $chat->receiver_id : $chat->sender_id;
        $counterpartType = $isSender ? $chat->receiver_type : $chat->sender_type;

        $counterpart = null;
        if (in_array($counterpartType, ['traveler', 'boombaan', 'tour_leader'])) {
            $counter = Passenger::find($counterpartId);
            $counterpart = [
                'id' => $counter?->id,
                'type' => $counterpartType,
                'full_name' => $counter?->full_name,
                'avatar' => $counter && $counter->avatar ? asset($counter->avatar) : null,
            ];
        } elseif ($counterpartType === 'admin') {
            $counter = User::find($counterpartId);
            $counterpart = [
                'id' => $counter?->id,
                'type' => $counterpartType,
                'full_name' => $counter?->name,
                'avatar' => null,
            ];
        }

        $data = $chat->toArray();
        $data['counterpart'] = $counterpart;
        $data['topic_fa'] = \App\Models\Chat::TOPICS[$chat->topic] ?? $chat->topic;

        return response()->json($data);
    }
}
