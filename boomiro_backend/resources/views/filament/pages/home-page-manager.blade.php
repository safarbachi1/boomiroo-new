<x-filament-panels::page>
    @vite(['resources/js/filament/home-page-manager.js'])

    <div class="space-y-8" x-data="homePageManager()">
        {{-- Hero --}}
        <section class="relative overflow-hidden rounded-[36px] border border-primary-200/60 bg-gradient-to-br from-[#159d9b] via-primary-700 to-primary-900 p-8 text-white shadow-2xl">
            <div class="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.12),_transparent_60%)]"></div>
            <div class="absolute -left-20 top-12 h-48 w-48 rounded-full bg-amber-400/40 blur-3xl"></div>
            <div class="absolute -right-16 -bottom-20 h-56 w-56 rounded-full bg-white/20 blur-3xl"></div>

            <div class="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                <div class="space-y-3">
                    <p class="text-xs uppercase tracking-[0.5em] text-white/70">Homepage CMS</p>
                    <h1 class="text-3xl font-bold leading-tight lg:text-4xl">مدیریت داده صفحه اصلی بومیرو</h1>
                    <p class="max-w-2xl text-sm text-white/80 lg:text-base">
                        پیکربندی کامل بنرها، مقاصد، اقامتگاه‌ها، تورها، نظرات و مجله — با پیش‌نمایش زنده و خروجی سازگار با API فرانت.
                    </p>
                </div>

                <div class="flex flex-wrap gap-3">
                    <button wire:click="togglePreview" type="button" class="inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-white/15 px-4 py-2.5 text-sm font-semibold backdrop-blur transition hover:bg-white/25">
                        <x-filament::icon icon="heroicon-o-eye" class="h-4 w-4" />
                        {{ $showPreview ? 'مخفی کردن پیش‌نمایش' : 'پیش‌نمایش' }}
                    </button>
                    <button wire:click="toggleApiPreview" type="button" class="inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-white/15 px-4 py-2.5 text-sm font-semibold backdrop-blur transition hover:bg-white/25">
                        <x-filament::icon icon="heroicon-o-code-bracket" class="h-4 w-4" />
                        {{ $showApiPreview ? 'مخفی JSON' : 'پیش‌نمایش JSON' }}
                    </button>
                    <button wire:click="saveSettings" type="button" class="inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-sm font-semibold text-primary-700 shadow-lg transition hover:bg-white/90">
                        <x-filament::icon icon="heroicon-o-check-circle" class="h-4 w-4" />
                        ذخیره تنظیمات
                    </button>
                </div>
            </div>
        </section>

        {{-- راهنما --}}
        <section class="rounded-[28px] border border-amber-200/70 bg-gradient-to-br from-amber-50 via-white to-orange-50/40 shadow-lg dark:border-amber-500/30 dark:from-amber-950/30 dark:via-slate-900 dark:to-slate-900">
            <button
                wire:click="toggleGuide"
                type="button"
                class="flex w-full items-center justify-between gap-4 px-6 py-4 text-right"
            >
                <div class="flex items-center gap-3">
                    <span class="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-200">
                        <x-filament::icon icon="heroicon-o-academic-cap" class="h-5 w-5" />
                    </span>
                    <div>
                        <h2 class="text-lg font-bold text-slate-800 dark:text-slate-100">راهنمای کار با این صفحه</h2>
                        <p class="text-sm text-slate-500">گردش کار حرفه‌ای از ویرایش تا انتشار در API</p>
                    </div>
                </div>
                <x-filament::icon
                    icon="heroicon-o-chevron-down"
                    @class(['h-5 w-5 text-slate-400 transition', 'rotate-180' => $showGuide])
                />
            </button>

            @if ($showGuide)
                <div class="border-t border-amber-200/60 px-6 pb-6 pt-4 dark:border-amber-500/20">
                    <div class="grid gap-4 lg:grid-cols-2">
                        <div class="space-y-3 rounded-2xl border border-slate-200/70 bg-white/80 p-4 dark:border-slate-700 dark:bg-slate-900/60">
                            <h3 class="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-100">
                                <span class="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-100 text-sm text-primary-700">۱</span>
                                انتخاب و پیکربندی بخش
                            </h3>
                            <ul class="list-inside list-disc space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                                <li>از منوی سمت راست یک بخش (مثلاً اقامتگاه شمال) را انتخاب کنید.</li>
                                <li>با سوییچ «فعال در API» نمایش بخش را روشن یا خاموش کنید.</li>
                                <li>تعداد، مرتب‌سازی، فیلتر استان/شهر و دسته را تنظیم کنید.</li>
                                <li>تغییرات در پیش‌نمایش زنده همان بخش دیده می‌شود.</li>
                            </ul>
                        </div>

                        <div class="space-y-3 rounded-2xl border border-slate-200/70 bg-white/80 p-4 dark:border-slate-700 dark:bg-slate-900/60">
                            <h3 class="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-100">
                                <span class="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-100 text-sm text-primary-700">۲</span>
                                ترتیب دستی آیتم‌ها
                            </h3>
                            <ul class="list-inside list-disc space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                                <li>با آیکون ≡ آیتم‌ها را بکشید و رها کنید (Drag & Drop).</li>
                                <li>از جستجو آیتم را پیدا کرده و «افزودن» بزنید تا به ابتدای لیست پین شود.</li>
                                <li>بدون پین، ترتیب بر اساس مرتب‌سازی خودکار است.</li>
                                <li>برای ویرایش جزئیات اقامتگاه یا تور از دکمه «اطلاعات بیشتر» استفاده کنید.</li>
                            </ul>
                        </div>

                        <div class="space-y-3 rounded-2xl border border-slate-200/70 bg-white/80 p-4 dark:border-slate-700 dark:bg-slate-900/60">
                            <h3 class="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-100">
                                <span class="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-100 text-sm text-primary-700">۳</span>
                                ذخیره و انتشار
                            </h3>
                            <ul class="list-inside list-disc space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                                <li>پس از هر تغییر مهم، «ذخیره تنظیمات» را بزنید (دکمه پایین صفحه هم همیشه در دسترس است).</li>
                                <li>ذخیره تنظیمات را در دیتابیس می‌نویسد و کش API را پاک می‌کند.</li>
                                <li>برای اعمال سریع در سایت، «کش کردن دیتا» (Warm) را بزنید.</li>
                                <li>خروجی نهایی در <code class="rounded bg-slate-100 px-1 text-xs dark:bg-slate-800">GET /api/home</code> بدون تغییر ساختار است.</li>
                            </ul>
                        </div>

                        <div class="space-y-3 rounded-2xl border border-slate-200/70 bg-white/80 p-4 dark:border-slate-700 dark:bg-slate-900/60">
                            <h3 class="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-100">
                                <span class="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-100 text-sm text-primary-700">۴</span>
                                نکات تخصصی
                            </h3>
                            <ul class="list-inside list-disc space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                                <li>بخش نظرات: منبع «ثابت» (CompanionReview) یا «واقعی» (Review API) قابل تعویض است.</li>
                                <li>بنرها از لیست بنرهای فعال انتخاب می‌شوند؛ هر بخش یک بنر دارد.</li>
                                <li>پیش‌نمایش JSON برای تیم فرانت — همان داده‌ای که اپلیکیشن می‌خواند.</li>
                                <li>اگر تصویر اقامتگاه نمی‌آید، در صفحه ویرایش اقامتگاه عکس اصلی را تنظیم کنید.</li>
                            </ul>
                        </div>
                    </div>

                    <div class="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-primary-200/60 bg-primary-50/50 px-4 py-3 dark:border-primary-500/30 dark:bg-primary-500/10">
                        <x-filament::icon icon="heroicon-o-light-bulb" class="h-5 w-5 text-primary-600 dark:text-primary-300" />
                        <p class="text-sm text-primary-800 dark:text-primary-100">
                            <strong>میانبر:</strong> ویرایش → ذخیره → کش کردن دیتا → بررسی پیش‌نمایش یا JSON
                        </p>
                    </div>
                </div>
            @endif
        </section>

        {{-- Cache --}}
        <section class="rounded-[28px] border border-white/30 bg-white/90 p-6 shadow-xl ring-1 ring-primary-100/40 backdrop-blur dark:border-slate-700/60 dark:bg-slate-900/80">
            <header class="mb-5">
                <h2 class="text-lg font-semibold text-slate-800 dark:text-slate-100">مدیریت کش API</h2>
                <p class="text-sm text-slate-500">endpoint: <code class="rounded bg-slate-100 px-2 py-0.5 text-xs dark:bg-slate-800">GET /api/home</code></p>
            </header>
            <div class="flex flex-col gap-4 md:flex-row md:items-end">
                <label class="flex flex-1 flex-col gap-2">
                    <span class="text-xs font-semibold uppercase tracking-wide text-slate-400">مدت کش (ساعت)</span>
                    <input wire:model="cacheDurationHours" type="number" min="1" max="168" class="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100" />
                </label>
                <div class="flex flex-wrap gap-3">
                    <button wire:click="clearCache" type="button" class="inline-flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-200">
                        <x-filament::icon icon="heroicon-o-trash" class="h-4 w-4" /> پاک کردن کش
                    </button>
                    <button wire:click="warmCache" type="button" class="inline-flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-200">
                        <x-filament::icon icon="heroicon-o-bolt" class="h-4 w-4" /> کش کردن دیتا
                    </button>
                    <button wire:click="refreshPreview" type="button" class="inline-flex items-center gap-2 rounded-2xl border border-primary-200 bg-primary-50 px-5 py-2.5 text-sm font-semibold text-primary-700 transition hover:bg-primary-100 dark:border-primary-400/60 dark:bg-primary-500/20 dark:text-primary-100">
                        <x-filament::icon icon="heroicon-o-arrow-path" class="h-4 w-4" /> بروزرسانی
                    </button>
                </div>
            </div>
        </section>

        @if ($showApiPreview)
            <section class="rounded-[28px] border border-slate-200/70 bg-slate-950 p-6 shadow-xl dark:border-slate-700">
                <header class="mb-4 flex items-center justify-between">
                    <div>
                        <h2 class="text-lg font-semibold text-white">خروجی JSON — همان فرمت API</h2>
                        <p class="text-sm text-slate-400">برای برنامه‌نویس فرانت؛ بدون نیاز به تغییر ساختار</p>
                    </div>
                    <button wire:click="refreshApiPreview" type="button" class="rounded-xl border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-900">بروزرسانی JSON</button>
                </header>
                <pre dir="ltr" class="max-h-[480px] overflow-auto rounded-2xl bg-black/50 p-4 text-left text-xs leading-relaxed text-emerald-300"><code>{{ $apiPreviewJson ?? '{}' }}</code></pre>
            </section>
        @endif

        @if ($showPreview)
            <section class="rounded-[28px] border border-slate-200/70 bg-gradient-to-br from-slate-50 via-white to-primary-50/30 p-6 shadow-xl dark:border-slate-700/60 dark:from-slate-900 dark:via-slate-900 dark:to-primary-950/20">
                <header class="mb-6">
                    <h2 class="text-lg font-semibold text-slate-800 dark:text-slate-100">پیش‌نمایش صفحه اصلی</h2>
                    <p class="text-sm text-slate-500">شبیه‌سازی بخش‌های فعال</p>
                </header>
                <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    @foreach ($previewData as $block)
                        <article @class([
                            'relative overflow-hidden rounded-3xl border p-5 shadow-sm',
                            'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800/80' => $block['enabled'],
                            'border-dashed border-slate-300 bg-slate-100/60 opacity-60 dark:border-slate-600' => ! $block['enabled'],
                        ])>
                            <div class="mb-4 flex items-center gap-3">
                                <span class="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary-100 text-primary-700 dark:bg-primary-500/20 dark:text-primary-100">
                                    <x-filament::icon :icon="$block['icon']" class="h-5 w-5" />
                                </span>
                                <div class="min-w-0 flex-1">
                                    <h3 class="truncate font-bold text-slate-800 dark:text-slate-100">{{ $block['label'] }}</h3>
                                    <p class="text-xs text-slate-500">
                                        @if ($block['preview_type'] === 'banner')
                                            {{ $block['banner'] ? 'بنر #' . $block['banner']['id'] : 'بدون بنر' }}
                                        @elseif ($block['preview_type'] === 'stats')
                                            ۴ کارت آماری
                                        @else
                                            {{ count($block['items']) }} / {{ $block['limit'] }} آیتم
                                        @endif
                                    </p>
                                </div>
                            </div>

                            @if ($block['preview_type'] === 'banner' && $block['banner'])
                                <div class="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700">
                                    @if ($block['banner']['image_desktop'])
                                        <img src="{{ $block['banner']['image_desktop'] }}" alt="" class="h-28 w-full object-cover" />
                                    @endif
                                    <div class="p-3">
                                        <p class="font-semibold text-slate-800 dark:text-slate-100">{{ $block['banner']['title'] }}</p>
                                        <p class="text-xs text-slate-500">{{ str($block['banner']['description'] ?? '')->limit(60) }}</p>
                                    </div>
                                </div>
                            @elseif ($block['preview_type'] === 'stats')
                                <div class="grid grid-cols-2 gap-2">
                                    @foreach ($block['stats'] as $stat)
                                        <div class="rounded-2xl bg-slate-50 px-3 py-2 text-center dark:bg-slate-900/60">
                                            <p class="text-lg font-black text-primary-600 dark:text-primary-300">{{ number_format($stat['count']) }}{{ $stat['suffix'] ?? '' }}</p>
                                            <p class="text-xs text-slate-500">{{ $stat['title'] }}</p>
                                        </div>
                                    @endforeach
                                </div>
                            @else
                                <div class="space-y-2">
                                    @forelse (array_slice($block['items'], 0, 3) as $item)
                                        <div class="flex items-center gap-3 rounded-2xl bg-slate-50 px-3 py-2 dark:bg-slate-900/50">
                                            @if (! empty($item['image']))
                                                <img src="{{ $item['image'] }}" alt="" class="h-10 w-10 shrink-0 rounded-xl object-cover" />
                                            @else
                                                <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-100 text-xs font-bold text-primary-700">#{{ $item['id'] }}</div>
                                            @endif
                                            <div class="min-w-0 flex-1">
                                                <p class="truncate text-sm font-semibold">{{ $item['title'] ?? '—' }}</p>
                                                <p class="truncate text-xs text-slate-500">{{ $item['subtitle'] ?? '' }}</p>
                                            </div>
                                            @if (! empty($item['admin_url']))
                                                <a
                                                    href="{{ $item['admin_url'] }}"
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    class="shrink-0 rounded-lg border border-primary-200 px-2 py-1 text-[10px] font-semibold text-primary-700 transition hover:bg-primary-50 dark:border-primary-500/40 dark:text-primary-200 dark:hover:bg-primary-500/10"
                                                    title="اطلاعات بیشتر"
                                                >
                                                    جزئیات
                                                </a>
                                            @endif
                                        </div>
                                    @empty
                                        <p class="text-sm text-slate-400">آیتمی نیست</p>
                                    @endforelse
                                </div>
                            @endif
                        </article>
                    @endforeach
                </div>
            </section>
        @endif

        <div class="grid gap-6 lg:grid-cols-[280px_1fr]">
            <aside class="space-y-2 rounded-[28px] border border-slate-200/70 bg-white/90 p-4 shadow-lg dark:border-slate-700/60 dark:bg-slate-900/80">
                <p class="mb-3 px-2 text-xs font-semibold uppercase tracking-widest text-slate-400">بخش‌ها</p>
                @foreach ($sections as $sectionKey => $section)
                    @php
                        $meta = \App\Services\HomePage\HomePageSectionDefaults::sectionMeta($sectionKey);
                        $block = collect($previewData)->firstWhere('key', $sectionKey);
                    @endphp
                    <button
                        type="button"
                        @click="selectSection('{{ $sectionKey }}')"
                        class="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-right text-sm font-semibold transition"
                        :class="isActive('{{ $sectionKey }}')
                            ? 'bg-primary-600 text-white shadow-md'
                            : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'"
                    >
                        <x-filament::icon :icon="$meta['icon']" class="h-5 w-5 shrink-0" />
                        <span class="min-w-0 flex-1 truncate">{{ $meta['label'] }}</span>
                        @if ($block && ($section['enabled'] ?? true))
                            <span
                                class="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold"
                                :class="isActive('{{ $sectionKey }}')
                                    ? 'bg-white/20 text-white'
                                    : 'bg-primary-100 text-primary-700 dark:bg-primary-500/20 dark:text-primary-100'"
                            >
                                @if ($meta['preview_type'] === 'stats') 4
                                @elseif ($meta['preview_type'] === 'banner') 1
                                @else {{ count($block['items'] ?? []) }}
                                @endif
                            </span>
                        @endif
                    </button>
                @endforeach
            </aside>

            <div class="relative min-h-[320px]">
                @foreach ($sections as $sectionKey => $section)
                    @php $meta = \App\Services\HomePage\HomePageSectionDefaults::sectionMeta($sectionKey); @endphp
                    <div
                        x-show="isActive('{{ $sectionKey }}')"
                        x-cloak
                        class="space-y-6"
                    >
                        @include('filament.pages.partials.home-page-section-editor', [
                            'sectionKey' => $sectionKey,
                            'meta' => $meta,
                        ])
                    </div>
                @endforeach
            </div>
        </div>

        {{-- نوار ذخیره چسبان --}}
        <div class="sticky bottom-4 z-20 mt-8">
            <div class="flex flex-col gap-3 rounded-[24px] border border-primary-200/70 bg-white/95 px-5 py-4 shadow-2xl ring-1 ring-primary-100/50 backdrop-blur dark:border-primary-500/30 dark:bg-slate-900/95 dark:ring-primary-500/20 sm:flex-row sm:items-center sm:justify-between">
                <div class="min-w-0">
                    <p class="text-sm font-bold text-slate-800 dark:text-slate-100">تغییرات ذخیره نشده؟</p>
                    <p class="text-xs text-slate-500">تنظیمات را ذخیره کنید، سپس برای اعمال در سایت کش را بازسازی کنید.</p>
                </div>
                <div class="flex flex-wrap gap-2">
                    <button wire:click="warmCache" type="button" class="inline-flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-200">
                        <x-filament::icon icon="heroicon-o-bolt" class="h-4 w-4" />
                        کش کردن دیتا
                    </button>
                    <button
                        wire:click="saveSettings"
                        wire:loading.attr="disabled"
                        wire:target="saveSettings"
                        type="button"
                        class="inline-flex items-center gap-2 rounded-2xl bg-primary-600 px-6 py-2.5 text-sm font-bold text-white shadow-lg transition hover:bg-primary-700 disabled:opacity-60"
                    >
                        <x-filament::icon icon="heroicon-o-check-circle" class="h-4 w-4" wire:loading.remove wire:target="saveSettings" />
                        <x-filament::icon icon="heroicon-o-arrow-path" class="h-4 w-4 animate-spin" wire:loading wire:target="saveSettings" />
                        <span wire:loading.remove wire:target="saveSettings">ذخیره تنظیمات</span>
                        <span wire:loading wire:target="saveSettings">در حال ذخیره...</span>
                    </button>
                </div>
            </div>
        </div>
    </div>

</x-filament-panels::page>
