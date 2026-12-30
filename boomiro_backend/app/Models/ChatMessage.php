<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class ChatMessage extends Model
{
    use HasFactory;

    protected $fillable = [
        'chat_id',
        'user_id',
        'user_type',
        'message',
        'file_path',
    ];

    public function chat()
    {
        return $this->belongsTo(Chat::class);
    }

    /**
     * به‌روزرسانی خودکار زمان خواندن پیام
     */
    public function markAsRead(): void
    {
        $this->update([
            'is_read' => true,
            'read_at' => now(),
        ]);
    }

    /**
     * بررسی اینکه پیام خوانده شده یا نه
     */
    public function isRead(): bool
    {
        return $this->is_read;
    }

    /**
     * scope برای پیام‌های خوانده نشده
     */
    public function scopeUnread($query)
    {
        return $query->where('is_read', false);
    }

    /**
     * scope برای پیام‌های یک چت خاص
     */
    public function scopeForChat($query, $chatId)
    {
        return $query->where('chat_id', $chatId);
    }

    /**
     * scope برای پیام‌های یک فرستنده خاص
     */
    public function scopeBySender($query, $senderType, $senderId = null)
    {
        $query->where('user_type', $senderType);
        
        if ($senderId) {
            $query->where('user_id', $senderId);
        }
        
        return $query;
    }
}
