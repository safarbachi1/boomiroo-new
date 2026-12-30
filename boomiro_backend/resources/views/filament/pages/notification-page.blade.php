<x-filament-panels::page>
    <div class="space-y-6">
        <div class="relative overflow-hidden rounded-[2.5rem] border border-primary-200/60 bg-gradient-to-br from-primary-50 via-white to-primary-100 p-8 text-primary-900 shadow-sm dark:border-primary-500/20 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 dark:text-primary-100">
            <div class="absolute -top-24 -left-24 h-56 w-56 rounded-full bg-primary-200/40 blur-3xl dark:bg-primary-500/30"></div>
            <div class="absolute -bottom-32 -right-16 h-64 w-64 rounded-full bg-emerald-200/40 blur-3xl dark:bg-emerald-500/20"></div>

            <div class="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                <div class="space-y-3">
                    <h2 class="text-2xl font-semibold">
                        طراحی و ارسال پیام‌های گردشگری جذاب
                    </h2>
                    <p class="text-sm leading-6 text-primary-800/80 dark:text-primary-200/70">
                        مخاطبان مناسب را انتخاب کنید، از تمپلت‌های آماده بهره ببرید و قبل از ارسال، نتیجهٔ نهایی را در قالب پیش‌نمایش موبایل مشاهده کنید.
                    </p>
                </div>
                <div class="flex flex-wrap items-center gap-3">
                    <div class="flex items-center gap-2 rounded-full bg-white/70 px-4 py-2 text-xs font-medium shadow-sm backdrop-blur dark:bg-white/10">
                        <span class="inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
                        آماده ارسال
                    </div>
                    <div class="flex items-center gap-2 rounded-full bg-white/70 px-4 py-2 text-xs font-medium shadow-sm backdrop-blur dark:bg-white/10">
                        <span class="inline-flex h-2 w-2 rounded-full bg-amber-500"></span>
                        پیش‌نمایش زنده پیام در سمت چپ صفحه
                    </div>
                </div>
            </div>
        </div>

        <div class="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,320px)]">
            <div class="rounded-3xl border border-dashed border-slate-200/60 bg-white/80 p-6 shadow-sm backdrop-blur dark:border-slate-700/60 dark:bg-slate-900/70">
                <form class="space-y-6" wire:submit.prevent>
                    {{ $this->form }}

                    <div class="flex flex-wrap items-center justify-end gap-3">
                        <x-filament::button
                            type="button"
                            icon="heroicon-o-paper-airplane"
                            wire:click="openSendConfirmModal"
                        >
                            ارسال پیام
                        </x-filament::button>
                    </div>
                </form>
            </div>

            @if($showSendConfirmModal)
                <div
                    class="fixed inset-0 z-50 flex items-center justify-center p-4"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="send-confirm-heading"
                >
                    <div
                        class="fixed inset-0 bg-gray-950/50 dark:bg-gray-950/75"
                        wire:click="closeSendConfirmModal"
                    ></div>
                    <div
                        class="relative z-10 w-full max-w-2xl max-h-[90vh] flex flex-col rounded-xl bg-white shadow-xl ring-1 ring-gray-950/5 dark:bg-gray-900 dark:ring-white/10"
                        wire:key="send-confirm-modal"
                    >
                        <div class="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-white/10">
                            <h2 id="send-confirm-heading" class="text-lg font-semibold text-gray-950 dark:text-white">
                                تأیید ارسال پیام
                            </h2>
                            <x-filament::icon-button
                                color="gray"
                                icon="heroicon-o-x-mark"
                                icon-alias="modal.close-button"
                                :label="__('filament::components/modal.actions.close.label')"
                                wire:click="closeSendConfirmModal"
                            />
                        </div>
                        <div class="flex flex-1 flex-col gap-4 overflow-y-auto px-6 py-6">
                            <p class="text-sm text-gray-600 dark:text-gray-400">
                                لیست افرادی که پیام برای آن‌ها ارسال می‌شود را بررسی کنید. روی هر بخش کلیک کنید تا باز شود و در صورت تأیید، ارسال را انجام دهید.
                            </p>
                            <div class="min-w-0">
                                @if($previewRecipients)
                                    @include('filament.pages.partials.recipient-list', [
                                        'passengers' => $previewRecipients['passengers'] ?? collect(),
                                        'users' => $previewRecipients['users'] ?? collect(),
                                    ])
                                @else
                                    <p class="text-gray-500 dark:text-gray-400">اطلاعاتی برای نمایش وجود ندارد.</p>
                                @endif
                            </div>
                        </div>
                        <div class="flex flex-wrap items-center justify-end gap-3 border-t border-gray-200 px-6 py-4 dark:border-white/10">
                            <x-filament::button color="gray" wire:click="closeSendConfirmModal">
                                انصراف
                            </x-filament::button>
                            <x-filament::button icon="heroicon-o-paper-airplane" wire:click="doSendAndClose">
                                تأیید و ارسال
                            </x-filament::button>
                        </div>
                    </div>
                </div>
            @endif

            <div class="lg:sticky lg:h-[500px] lg:top-[200px] lg:flex flex-col rounded-3xl border border-primary-200/60 bg-white/80 p-6 text-primary-900 shadow-sm backdrop-blur dark:border-primary-500/30 dark:bg-slate-900/60 dark:text-primary-100" style="top: 70px;">
                <div class="mb-4 space-y-1 text-center">
                    <h3 class="text-sm font-semibold">پیش‌نمایش پیام روی گوشی</h3>
                    <p class="text-xs text-primary-800/70 dark:text-primary-200/60">
                        متن پیام در لحظه نمایش داده می‌شود تا ظاهر نهایی را قبل از ارسال بررسی کنید.
                    </p>
                </div>

                @include('filament.resources.sms-templates.preview', [
                    'statePath' => 'message',
                    'gifUrl' => asset('storage/images/activity-feed.gif'),
                ])
            </div>
        </div>
    </div>
</x-filament-panels::page>
