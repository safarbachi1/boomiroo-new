<x-filament-panels::page>
    <style>
        .bm-chat-shell {
            display: flex;
            flex-direction: column;
            width: 100%;
            height: calc(100vh - 185px);
            min-height: 540px;
            max-height: 820px;
            background: #ffffff;
            border: 1px solid #e2e8f0;
            border-radius: 20px;
            overflow: hidden;
            box-shadow: 0 10px 30px -12px rgba(15, 23, 42, 0.08), 0 4px 12px -4px rgba(15, 23, 42, 0.04);
        }
        .dark .bm-chat-shell {
            background: #111827;
            border-color: #1f2937;
            box-shadow: 0 10px 30px -12px rgba(0, 0, 0, 0.45);
        }

        /* Header */
        .bm-chat-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 16px;
            padding: 16px 24px;
            background: #ffffff;
            border-bottom: 1px solid #eef2f6;
            z-index: 20;
        }
        .dark .bm-chat-header {
            background: #111827;
            border-bottom-color: #1f2937;
        }
        .bm-avatar-wrap {
            position: relative;
            flex-shrink: 0;
        }
        .bm-avatar {
            width: 46px;
            height: 46px;
            border-radius: 9999px;
            object-fit: cover;
            border: 2px solid #ccfbf1;
            background: #f0fdfa;
        }
        .dark .bm-avatar {
            border-color: #134e4a;
            background: #1f2937;
        }
        .bm-status-dot {
            position: absolute;
            bottom: 1px;
            right: 1px;
            width: 12px;
            height: 12px;
            border-radius: 9999px;
            border: 2px solid #ffffff;
        }
        .dark .bm-status-dot {
            border-color: #111827;
        }
        .bm-status-dot.is-open { background: #10b981; }
        .bm-status-dot.is-closed { background: #94a3b8; }

        .bm-topic-chip {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            margin-top: 4px;
            padding: 2px 10px;
            border-radius: 9999px;
            font-size: 12px;
            font-weight: 500;
            background: #f0fdfa;
            color: #0f766e;
            border: 1px solid #ccfbf1;
        }
        .dark .bm-topic-chip {
            background: rgba(13, 148, 136, 0.15);
            color: #5eead4;
            border-color: rgba(45, 212, 191, 0.25);
        }

        .bm-status-badge {
            display: inline-flex;
            align-items: center;
            gap: 7px;
            padding: 6px 14px;
            border-radius: 9999px;
            font-size: 12px;
            font-weight: 600;
        }
        .bm-status-badge.is-open {
            background: #ecfdf5;
            color: #047857;
            border: 1px solid #a7f3d0;
        }
        .bm-status-badge.is-closed {
            background: #fef2f2;
            color: #b91c1c;
            border: 1px solid #fecaca;
        }
        .dark .bm-status-badge.is-open {
            background: rgba(16, 185, 129, 0.15);
            color: #6ee7b7;
            border-color: rgba(16, 185, 129, 0.3);
        }
        .dark .bm-status-badge.is-closed {
            background: rgba(239, 68, 68, 0.15);
            color: #fca5a5;
            border-color: rgba(239, 68, 68, 0.3);
        }

        /* Messages Area */
        .bm-chat-body {
            position: relative;
            flex: 1;
            overflow-y: auto;
            padding: 24px 28px;
            background-color: #f8fafc;
            scroll-behavior: smooth;
        }
        .dark .bm-chat-body {
            background-color: #0b1120;
        }
        .bm-chat-body::before {
            content: "";
            position: fixed;
            inset: 0;
            pointer-events: none;
            background-image: url('{{ asset('images/tourism-texture.png') }}');
            background-repeat: repeat;
            background-size: 360px;
            opacity: 0.035;
            z-index: 0;
        }
        .bm-messages-inner {
            position: relative;
            z-index: 1;
            max-width: 100%;
            margin: 0 auto;
            display: flex;
            flex-direction: column;
            gap: 16px;
        }

        /* Date Divider */
        .bm-date-divider {
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 8px 0;
        }
        .bm-date-pill {
            padding: 4px 14px;
            border-radius: 9999px;
            font-size: 11px;
            font-weight: 500;
            color: #64748b;
            background: #ffffff;
            border: 1px solid #e2e8f0;
            box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
        }
        .dark .bm-date-pill {
            color: #94a3b8;
            background: #1e293b;
            border-color: #334155;
        }

        /* Message Row & Bubbles */
        .bm-msg-row {
            display: flex;
            align-items: flex-end;
            gap: 10px;
            width: 100%;
        }
        .bm-msg-row.is-me {
            justify-content: flex-start;
        }
        .bm-msg-row.is-other {
            justify-content: flex-start;
            flex-direction: row-reverse;
        }
        .bm-msg-avatar {
            width: 34px;
            height: 34px;
            border-radius: 9999px;
            object-fit: cover;
            flex-shrink: 0;
            border: 1px solid #e2e8f0;
            background: #ffffff;
        }
        .dark .bm-msg-avatar {
            border-color: #334155;
            background: #1e293b;
        }
        .bm-msg-stack {
            display: flex;
            flex-direction: column;
            max-width: min(72%, 560px);
        }
        .bm-msg-row.is-me .bm-msg-stack {
            align-items: flex-start;
        }
        .bm-msg-row.is-other .bm-msg-stack {
            align-items: flex-end;
        }
        .bm-msg-meta {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-bottom: 5px;
            padding: 0 4px;
            font-size: 11.5px;
            color: #64748b;
        }
        .dark .bm-msg-meta {
            color: #94a3b8;
        }
        .bm-msg-bubble {
            padding: 10px 14px;
            font-size: 14px;
            line-height: 1.65;
            word-break: break-word;
            white-space: normal;
            transition: transform 0.15s ease;
        }
        .bm-msg-text {
            white-space: pre-line;
        }
        .bm-msg-bubble.is-me {
            background: linear-gradient(135deg, #0d9488 0%, #0f766e 100%);
            color: #ffffff;
            border-radius: 18px 18px 4px 18px;
            box-shadow: 0 4px 14px -4px rgba(13, 148, 136, 0.38);
        }
        .bm-msg-bubble.is-other {
            background: #ffffff;
            color: #1e293b;
            border: 1px solid #e2e8f0;
            border-radius: 18px 18px 18px 4px;
            box-shadow: 0 2px 8px -2px rgba(15, 23, 42, 0.05);
        }
        .dark .bm-msg-bubble.is-other {
            background: #1e293b;
            color: #f1f5f9;
            border-color: #334155;
        }
        .bm-msg-time {
            display: flex;
            align-items: center;
            justify-content: flex-end;
            gap: 4px;
            margin-top: 6px;
            font-size: 11px;
            opacity: 0.78;
        }

        /* Composer Footer */
        .bm-chat-footer {
            padding: 14px 20px;
            background: #ffffff;
            border-top: 1px solid #eef2f6;
            z-index: 20;
        }
        .dark .bm-chat-footer {
            background: #111827;
            border-top-color: #1f2937;
        }
        .bm-composer-box {
            max-width: 100%;
            margin: 0 auto;
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 6px 8px 6px 10px;
            background: #f8fafc;
            border: 1.5px solid #e2e8f0;
            border-radius: 9999px;
            transition: border-color 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
            position: relative;
        }
        .bm-composer-box:focus-within {
            background: #ffffff;
            border-color: #0d9488;
            box-shadow: 0 0 0 4px rgba(13, 148, 136, 0.12);
        }
        .dark .bm-composer-box {
            background: #1f2937;
            border-color: #374151;
        }
        .dark .bm-composer-box:focus-within {
            background: #111827;
            border-color: #14b8a6;
            box-shadow: 0 0 0 4px rgba(20, 184, 166, 0.16);
        }
        .bm-composer-input {
            flex: 1;
            border: none !important;
            outline: none !important;
            box-shadow: none !important;
            background: transparent !important;
            padding: 8px 12px;
            font-size: 14px;
            color: #0f172a;
        }
        .dark .bm-composer-input {
            color: #f8fafc;
        }
        .bm-icon-btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 38px;
            height: 38px;
            border-radius: 9999px;
            color: #64748b;
            transition: all 0.18s ease;
            cursor: pointer;
        }
        .bm-icon-btn:hover {
            background: #e2e8f0;
            color: #0f766e;
        }
        .dark .bm-icon-btn {
            color: #94a3b8;
        }
        .dark .bm-icon-btn:hover {
            background: #374151;
            color: #5eead4;
        }
        .bm-send-btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 42px;
            height: 42px;
            border-radius: 9999px;
            border: none;
            transition: all 0.2s ease;
            flex-shrink: 0;
        }
        .bm-send-btn.is-active {
            background: linear-gradient(135deg, #0d9488 0%, #0f766e 100%);
            color: #ffffff;
            cursor: pointer;
            box-shadow: 0 4px 12px rgba(13, 148, 136, 0.35);
        }
        .bm-send-btn.is-active:hover {
            transform: translateY(-1px) scale(1.03);
            box-shadow: 0 6px 16px rgba(13, 148, 136, 0.45);
        }
        .bm-send-btn.is-disabled {
            background: #e2e8f0;
            color: #94a3b8;
            cursor: not-allowed;
        }
        .dark .bm-send-btn.is-disabled {
            background: #374151;
            color: #6b7280;
        }
    </style>

    <div class="bm-chat-shell">
        <!-- هدر گفتگو -->
        <div class="bm-chat-header">
            <div class="flex items-center gap-3.5 min-w-0">
                <div class="bm-avatar-wrap">
                    <img src="{{ $counterpart['avatar'] ?? asset('images/default-avatar.png') }}"
                         alt="Avatar"
                         class="bm-avatar">
                    <span class="bm-status-dot {{ $chat->status === 'open' ? 'is-open' : 'is-closed' }}"></span>
                </div>
                <div class="min-w-0">
                    <h3 class="text-base font-bold text-gray-900 dark:text-gray-100 truncate">
                        {{ $counterpart['full_name'] ?? 'کاربر بومیرو' }}
                    </h3>
                    <div class="bm-topic-chip">
                        <span>موضوع:</span>
                        <span>{{ match($chat->topic) {
                            'reservation_status' => 'بررسی وضعیت رزرو',
                            'financial' => 'مالی',
                            'bug_report' => 'گزارش خطا',
                            'data_correction' => 'اصلاح اطلاعات',
                            'delete_account' => 'حذف حساب کاربری',
                            'other' => 'سایر موارد',
                            default => $chat->topic
                        } }}</span>
                    </div>
                </div>
            </div>

            <div class="flex items-center gap-2 flex-shrink-0">
                <span class="bm-status-badge {{ $chat->status === 'open' ? 'is-open' : 'is-closed' }}">
                    <span class="w-2 h-2 rounded-full {{ $chat->status === 'open' ? 'bg-emerald-500 animate-pulse' : 'bg-red-500' }}"></span>
                    {{ $chat->status === 'open' ? 'گفتگو فعال' : 'بسته شده' }}
                </span>
            </div>
        </div>

        <!-- لیست پیام‌ها -->
        <div class="bm-chat-body" id="messages-container">
            <div class="bm-messages-inner">
                @php $lastDate = null; @endphp

                @forelse($messages as $message)
                    @php
                        $currentDate = $message->created_at ? $message->created_at->format('Y/m/d') : null;
                        $showDateDivider = $currentDate && $currentDate !== $lastDate;
                        $lastDate = $currentDate;

                        $isMe = (bool) $message->isSentByCurrentUser;
                        $senderName = $message->sender_name ?? ($isMe ? 'پشتیبانی بومیرو' : 'کاربر');
                    @endphp

                    @if($showDateDivider)
                        <div class="bm-date-divider">
                            <span class="bm-date-pill">{{ $currentDate }}</span>
                        </div>
                    @endif

                    <div class="bm-msg-row {{ $isMe ? 'is-me' : 'is-other' }}">
                        <img src="{{ $message->sender_avatar ?? asset('images/default-avatar.png') }}"
                             alt="{{ $senderName }}"
                             class="bm-msg-avatar">

                        <div class="bm-msg-stack">
                            <div class="bm-msg-meta">
                                <span class="font-semibold text-gray-700 dark:text-gray-300">{{ $senderName }}</span>
                            </div>

                            <div class="bm-msg-bubble {{ $isMe ? 'is-me' : 'is-other' }}">
                                @if(!empty($message->message))
                                    <div class="bm-msg-text">{{ trim($message->message) }}</div>
                                @endif

                                @if(!empty($message->file_path))
                                    @php
                                        $fileName = basename($message->file_path);
                                        $fileUrl = Storage::url($message->file_path);
                                        $fileExtension = strtolower(pathinfo($fileName, PATHINFO_EXTENSION));
                                        $imageExtensions = ['jpg','jpeg','png','gif','webp'];
                                    @endphp

                                    @if(in_array($fileExtension, $imageExtensions))
                                        <div class="mt-2.5">
                                            <a href="{{ $fileUrl }}" target="_blank" class="block overflow-hidden rounded-xl border {{ $isMe ? 'border-white/25' : 'border-gray-200 dark:border-gray-700' }}">
                                                <img src="{{ $fileUrl }}" alt="{{ $fileName }}" class="max-w-[240px] max-h-[220px] object-cover hover:scale-105 transition-transform duration-200">
                                            </a>
                                        </div>
                                    @else
                                        <div class="mt-2.5 flex items-center gap-2.5 px-3 py-2 rounded-xl {{ $isMe ? 'bg-white/15 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100' }}">
                                            <svg class="h-5 w-5 flex-shrink-0 opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"/>
                                            </svg>
                                            <a href="{{ $fileUrl }}" target="_blank" class="flex-1 text-xs font-medium truncate underline-offset-2 hover:underline">
                                                {{ $fileName }}
                                            </a>
                                            <a href="{{ $fileUrl }}" download class="p-1 rounded-lg hover:bg-black/10 transition-colors" title="دانلود">
                                                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M12 12v8m0 0l-4-4m4 4l4-4M12 4v8"/>
                                                </svg>
                                            </a>
                                        </div>
                                    @endif
                                @endif

                                <div class="bm-msg-time">
                                    <span>{{ $message->created_at ? $message->created_at->format('H:i') : '' }}</span>
                                    @if($isMe)
                                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M5 13l4 4L19 7"/>
                                        </svg>
                                    @endif
                                </div>
                            </div>
                        </div>
                    </div>
                @empty
                    <div class="flex flex-col items-center justify-center py-16 text-center">
                        <div class="w-16 h-16 rounded-2xl bg-teal-50 dark:bg-teal-900/30 flex items-center justify-center mb-3 text-teal-600 dark:text-teal-400">
                            <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
                            </svg>
                        </div>
                        <p class="text-sm font-medium text-gray-600 dark:text-gray-300">هنوز پیامی در این گفتگو ثبت نشده است</p>
                        <p class="text-xs text-gray-400 mt-1">اولین پاسخ خود را در کادر پایین بنویسید</p>
                    </div>
                @endforelse
            </div>
        </div>

        <!-- فرم ارسال پیام -->
        @if($record->status === 'open' || (auth()->check() && auth()->user()->can('manage_chats')))
            <div class="bm-chat-footer">
                @if($messageFilePreview)
                    <div class="max-w-[960px] mx-auto mb-3 flex items-center gap-3 p-2.5 rounded-xl bg-teal-50/70 dark:bg-gray-800 border border-teal-200/70 dark:border-gray-700 w-fit">
                        <img src="{{ $messageFilePreview }}" class="h-12 w-12 object-cover rounded-lg border border-white shadow-sm" alt="پیش‌نمایش فایل">
                        <div class="text-xs text-gray-600 dark:text-gray-300">تصویر آماده ارسال</div>
                        <button type="button"
                                wire:click="removeFile"
                                class="p-1.5 rounded-full text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
                                title="حذف فایل">
                            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                            </svg>
                        </button>
                    </div>
                @endif

                <div class="bm-composer-box">
                    <!-- انتخاب فایل -->
                    <label class="bm-icon-btn" title="پیوست فایل">
                        <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"/>
                        </svg>
                        <input type="file" wire:model="messageFile" class="hidden" accept="image/*,application/pdf,.doc,.docx">
                    </label>

                    <!-- دکمه ایموجی -->
                    <button type="button"
                            class="bm-icon-btn"
                            wire:click="toggleEmojiPicker"
                            title="ایموجی">
                        <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                        </svg>
                    </button>

                    <!-- پنجره ایموجی -->
                    @if($showEmojiPicker)
                        <div class="absolute bottom-16 right-4 z-30 p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-xl">
                            <div class="grid grid-cols-7 gap-1">
                                @foreach(['😀','😂','😍','🥳','👍','💖','😢','❤️','🔥','👌','😎','🤔','😊','🎉'] as $emoji)
                                    <button type="button"
                                            wire:click="addEmoji('{{ $emoji }}')"
                                            class="text-xl p-1.5 hover:bg-teal-50 dark:hover:bg-gray-700 rounded-lg transition-colors">
                                        {{ $emoji }}
                                    </button>
                                @endforeach
                            </div>
                        </div>
                    @endif

                    <!-- ورودی متن -->
                    <input type="text"
                           wire:model.live="comment"
                           placeholder="پاسخ خود را اینجا بنویسید..."
                           class="bm-composer-input"
                           wire:keydown.enter.prevent="sendMessage">

                    <!-- دکمه ارسال -->
                    <button type="button"
                            wire:click="sendMessage"
                            class="bm-send-btn {{ $this->canSend ? 'is-active' : 'is-disabled' }}"
                            {{ $this->canSend ? '' : 'disabled' }}
                            title="ارسال پیام">
                        <svg class="h-5 w-5 -rotate-90 rtl:rotate-180" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
                        </svg>
                    </button>
                </div>
            </div>
        @else
            <div class="bm-chat-footer text-center">
                <div class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 text-xs font-medium">
                    <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                    </svg>
                    <span>این گفتگو بسته شده است و امکان ارسال پیام جدید وجود ندارد.</span>
                </div>
            </div>
        @endif
    </div>

    @push('scripts')
        <script>
            const scrollMessages = () => {
                const container = document.getElementById('messages-container');
                if (container) container.scrollTop = container.scrollHeight;
            };
            document.addEventListener('DOMContentLoaded', () => setTimeout(scrollMessages, 80));
            document.addEventListener('livewire:navigated', () => setTimeout(scrollMessages, 120));
            document.addEventListener('livewire:initialized', () => {
                Livewire.on('messageSent', () => setTimeout(scrollMessages, 80));
            });
        </script>
    @endpush
</x-filament-panels::page>
