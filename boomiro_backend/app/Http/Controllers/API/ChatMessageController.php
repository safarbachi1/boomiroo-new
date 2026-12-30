<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Chat;
use App\Models\ChatMessage;
use Illuminate\Http\Request;

class ChatMessageController extends Controller
{
    public function store(Request $request, Chat $chat)
    {
        $request->validate([
            'message' => 'nullable|string',
            'file' => 'nullable|file|max:10240', // حداکثر ۱۰ مگابایت
        ]);

        // 🔹 تشخیص کاربر لاگین شده
        if (auth()->guard('passengers_api')->check()) {
            $actor = auth()->guard('passengers_api')->user();
            $userId = $actor->id;
        } else {
            // ادمین
            $userId = auth()->id();
        }

        // 🔹 آپلود فایل (در صورت وجود)
        $filePath = null;
        if ($request->hasFile('file')) {
            $filePath = $request->file('file')->store('chat_files', 'public');
        }

        // 🔹 ایجاد پیام
        $message = $chat->messages()->create([
            'user_id'   => $userId,
            'user_type' => $request->input('user_type', 'passenger'),
            'message'   => $request->message,
            'file_path' => ($filePath ?? null),
        ]);

        return response()->json([
            'success' => true,
            'data'    => $message,
        ]);
    }


    public function destroy(Chat $chat, ChatMessage $message)
    {
        $message->delete();
        return response()->json(['status' => 'deleted']);
    }
}
