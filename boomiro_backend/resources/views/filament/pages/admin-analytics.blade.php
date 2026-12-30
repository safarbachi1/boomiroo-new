<x-filament-panels::page>
    <div class="space-y-10">
        <section
            class="relative overflow-hidden rounded-[36px] border border-primary-200/60 bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 p-8 text-white shadow-2xl"
        >
            <div class="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.12),_transparent_60%)]"></div>
            <div class="absolute -left-20 top-12 h-48 w-48 rounded-full bg-amber-400/40 blur-3xl"></div>
            <div class="absolute -right-16 -bottom-20 h-56 w-56 rounded-full bg-white/20 blur-3xl"></div>

            <div class="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                <div class="flex items-center gap-4">
                    <div class="flex h-[72px] w-[72px] items-center justify-center rounded-3xl bg-white/25 shadow-inner ring-2 ring-white/40">
                        @if (data_get($userSnapshot, 'avatar'))
                            <img src="{{ data_get($userSnapshot, 'avatar') }}" alt="avatar" class="h-full w-full rounded-3xl object-cover" />
                        @else
                            <x-filament::icon icon="heroicon-o-user-circle" class="h-12 w-12 text-white/80" />
                        @endif
                    </div>
                    <div class="space-y-2">
                        <h1 class="text-3xl font-bold leading-tight lg:text-4xl">
                            تحلیل عملکرد مدیریتی
                        </h1>
                        <p class="text-sm text-white/80 lg:text-base">
                            نگاهی جامع به فعالیت‌های اخیر کاربران، اقامتگاه‌ها و تورها با امکان فیلتر و مقایسه پویا.
                        </p>
                    </div>
                </div>

                <div class="grid gap-3 text-sm text-white/85 sm:grid-cols-2">
                    <div class="rounded-2xl border border-white/20 bg-white/15 px-4 py-3 backdrop-blur">
                        <span class="block text-xs text-white/60">مدیر جاری</span>
                        <span class="font-semibold">{{ data_get($userSnapshot, 'name', '---') }}</span>
                        <span class="block text-xs text-white/60">{{ data_get($userSnapshot, 'email') }}</span>
                    </div>
                    <div class="rounded-2xl border border-white/20 bg-white/15 px-4 py-3 backdrop-blur">
                        <span class="block text-xs text-white/60">آخرین ورود</span>
                        <span class="font-semibold">{{ data_get($userSnapshot, 'last_login_at', '---') }}</span>
                        <span class="block text-xs text-white/60">{{ data_get($userSnapshot, 'last_login_diff', '') }}</span>
                    </div>
                </div>
            </div>
        </section>

        <section class="rounded-[28px] border border-white/30 bg-white/90 p-6 shadow-xl ring-1 ring-primary-100/40 backdrop-blur dark:border-slate-700/60 dark:bg-slate-900/80 dark:ring-primary-500/40">
            <header class="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <div>
                    <h2 class="text-lg font-semibold text-slate-800 dark:text-slate-100">فیلترهای تحلیلی</h2>
                    <p class="text-sm text-slate-500 dark:text-slate-400">
                        بازه، وضعیت و استان موردنظر را انتخاب کنید تا نمودارها به‌روزرسانی شوند.
                    </p>
                </div>
                <button
                    wire:click="resetFilters"
                    class="inline-flex items-center gap-2 rounded-2xl border border-primary-200 bg-primary-50 px-4 py-2 text-sm font-semibold text-primary-700 transition hover:bg-primary-100 dark:border-primary-400/60 dark:bg-primary-500/20 dark:text-primary-100 dark:hover:bg-primary-500/30"
                >
                    <x-filament::icon icon="heroicon-o-arrow-path" class="h-4 w-4" />
                    بازنشانی فیلترها
                </button>
            </header>

            <div class="mt-6 grid gap-4 md:grid-cols-3">
                <label class="flex flex-col gap-2 text-slate-700 dark:text-slate-200">
                    <span class="text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">بازه زمانی</span>
                    <select
                        wire:model.live="filters.interval"
                        class="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-primary-400 dark:focus:ring-primary-500/60"
                    >
                        @foreach ($intervalOptions as $value => $label)
                            <option value="{{ $value }}">{{ $label }}</option>
                        @endforeach
                    </select>
                </label>

                <label class="flex flex-col gap-2 text-slate-700 dark:text-slate-200">
                    <span class="text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">وضعیت</span>
                    <select
                        wire:model.live="filters.status"
                        class="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-primary-400 dark:focus:ring-primary-500/60"
                    >
                        @foreach ($statusOptions as $value => $label)
                            <option value="{{ $value }}">{{ $label }}</option>
                        @endforeach
                    </select>
                </label>

                <label class="flex flex-col gap-2 text-slate-700 dark:text-slate-200">
                    <span class="text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">استان</span>
                    <select
                        wire:model.live="filters.province_id"
                        class="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-primary-400 dark:focus:ring-primary-500/60"
                    >
                        <option value="">تمام استان‌ها</option>
                        @foreach ($provinceOptions as $value => $label)
                            <option value="{{ $value }}">{{ $label }}</option>
                        @endforeach
                    </select>
                </label>
            </div>
        </section>

        <div class="grid gap-6 md:grid-cols-2 xl:grid-cols-2">
            <div>
                @livewire(App\Filament\Widgets\AdminAnalyticsAccommodationsChart::class, ['filters' => $filters], key('accommodations-'.$this->filtersSignature))
            </div>
            <div>
                @livewire(App\Filament\Widgets\AdminAnalyticsToursChart::class, ['filters' => $filters], key('tours-'.$this->filtersSignature))
            </div>
            <div>
                @livewire(App\Filament\Widgets\AdminAnalyticsTravelersChart::class, ['filters' => $filters], key('travelers-'.$this->filtersSignature))
            </div>
            <div>
                @livewire(App\Filament\Widgets\AdminAnalyticsBoombaanChart::class, ['filters' => $filters], key('boombaan-'.$this->filtersSignature))
            </div>
            <div>
                @livewire(App\Filament\Widgets\AdminAnalyticsHeadsChart::class, ['filters' => $filters], key('heads-'.$this->filtersSignature))
            </div>
            <div>
                @livewire(App\Filament\Widgets\AdminAnalyticsInstallmentsChart::class, ['filters' => $filters], key('installments-'.$this->filtersSignature))
            </div>
        </div>

        <section class="rounded-[28px] border border-white/20 bg-white/95 p-6 shadow-xl ring-1 ring-white/30 backdrop-blur dark:border-slate-700/60 dark:bg-slate-900/80 dark:ring-slate-700/40">
            <header class="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <div>
                    <h2 class="text-lg font-semibold text-slate-800 dark:text-slate-100">آخرین کدهای تخفیف ثبت‌شده</h2>
                    <p class="text-sm text-slate-500 dark:text-slate-400">
                        نمایی سریع از تازه‌ترین کمپین‌های تخفیف فعال در سامانه.
                    </p>
                </div>
            </header>

            <div class="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                @forelse ($latestDiscounts as $discount)
                    <div class="relative overflow-hidden rounded-3xl border border-slate-100 bg-gradient-to-br from-white via-slate-50 to-slate-100/60 p-5 shadow dark:border-slate-700/60 dark:from-slate-900 dark:via-slate-900/70 dark:to-slate-800/60">
                        <div class="flex items-center justify-between">
                            <span class="rounded-full bg-primary-100 px-3 py-1 text-xs font-semibold text-primary-700 dark:bg-primary-500/20 dark:text-primary-100">
                                {{ $discount['code'] ?? 'کد ندارد' }}
                            </span>
                            <span class="text-xs text-slate-400 dark:text-slate-500">
                                {{ \Illuminate\Support\Str::upper($discount['plan_type'] ?? '-') }}
                            </span>
                        </div>
                        <div class="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-200">
                            <p>
                                نوع تخفیف:
                                <span class="font-semibold text-slate-700 dark:text-slate-100">{{ $discount['type'] ?? '-' }}</span>
                            </p>
                            <p>
                                مقدار:
                                <span class="font-semibold text-primary-600 dark:text-primary-300">
                                    @if (!empty($discount['percent']))
                                        {{ $discount['percent'] }}%
                                    @elseif (!empty($discount['amount']))
                                        {{ number_format($discount['amount']) }} تومان
                                    @else
                                        ---
                                    @endif
                                </span>
                            </p>
                            <p class="text-xs text-slate-400 dark:text-slate-500">
                                {{ $discount['start_at'] ? 'از ' . $discount['start_at'] : '' }}
                                {{ $discount['end_at'] ? ' تا ' . $discount['end_at'] : '' }}
                            </p>
                        </div>
                    </div>
                @empty
                    <div class="col-span-full rounded-3xl border border-dashed border-slate-200 bg-slate-50 px-6 py-12 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-400">
                        هیچ کد تخفیف فعالی ثبت نشده است.
                    </div>
                @endforelse
            </div>
        </section>

        <section class="grid gap-6 lg:grid-cols-2">
            <div class="h-full rounded-[28px] border border-white/20 bg-white/95 p-6 shadow-xl ring-1 ring-white/30 backdrop-blur dark:border-slate-700/60 dark:bg-slate-900/80 dark:ring-slate-700/40">
                <header class="flex items-center justify-between">
                    <div>
                        <h3 class="text-lg font-semibold text-slate-800 dark:text-slate-100">رزروهای اقامتگاه در انتظار تایید</h3>
                        <p class="text-sm text-slate-500 dark:text-slate-400">اقدام سریع برای تایید یا رد رزروهای اقامتگاه.</p>
                    </div>
                </header>

                <div class="mt-5 space-y-4">
                    @forelse (data_get($pendingReservations, 'accommodations', []) as $reservation)
                        <div class="rounded-2xl border border-slate-100 bg-slate-50/60 p-4 shadow-sm transition hover:border-primary-200 hover:bg-white dark:border-slate-700 dark:bg-slate-900/70 dark:hover:border-primary-400/60 dark:hover:bg-slate-900">
                            <div class="flex flex-col gap-3">
                                <div class="flex items-center justify-between text-sm">
                                    <span class="font-semibold text-slate-700 dark:text-slate-100">{{ $reservation['entity'] ?? 'اقامتگاه نامشخص' }}</span>
                                    <span class="text-xs text-slate-400 dark:text-slate-500">{{ $reservation['province'] ?? 'استان نامشخص' }}</span>
                                </div>
                                <div class="grid gap-2 text-xs text-slate-500 sm:grid-cols-2 dark:text-slate-300">
                                    <span>مهمان: <strong class="text-slate-700 dark:text-slate-100">{{ $reservation['guest_name'] ?? '-' }}</strong></span>
                                    <span>تاریخ ورود: <strong class="text-slate-700 dark:text-slate-100">{{ $reservation['checkin'] ? verta($reservation['checkin'])->format('Y/m/d') : '-' }}</strong></span>
                                    <span>تاریخ خروج: <strong class="text-slate-700 dark:text-slate-100">{{ $reservation['checkout'] ? verta($reservation['checkout'])->format('Y/m/d') : '-' }}</strong></span>
                                    <span>مبلغ: <strong class="text-slate-700 dark:text-slate-100">{{ number_format($reservation['final_price'] ?? 0) }} تومان</strong></span>
                                </div>
                                <div class="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
                                    <span>کد پیگیری: {{ $reservation['tracking_code'] ?? '---' }}</span>
                                    <div class="flex gap-2">
                                        <button
                                            wire:click="approveReservation('accommodation', {{ $reservation['id'] }})"
                                            wire:loading.attr="disabled"
                                            wire:target="approveReservation"
                                            class="inline-flex items-center gap-2 rounded-xl bg-success-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-success-600 dark:bg-success-600 dark:hover:bg-success-500"
                                        >
                                            <x-filament::icon icon="heroicon-o-check-circle" class="h-4 w-4" />
                                            تایید
                                        </button>
                                        <button
                                            wire:click="rejectReservation('accommodation', {{ $reservation['id'] }})"
                                            wire:loading.attr="disabled"
                                            wire:target="rejectReservation"
                                            class="inline-flex items-center gap-2 rounded-xl bg-danger-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-danger-600 dark:bg-danger-600 dark:hover:bg-danger-500"
                                        >
                                            <x-filament::icon icon="heroicon-o-x-circle" class="h-4 w-4" />
                                            رد
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    @empty
                        <div class="rounded-3xl border border-dashed border-slate-200 bg-slate-50 px-6 py-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-400">
                            رزروی در انتظار تایید وجود ندارد.
                        </div>
                    @endforelse
                </div>
            </div>

            <div class="h-full rounded-[28px] border border-white/20 bg-white/95 p-6 shadow-xl ring-1 ring-white/30 backdrop-blur dark:border-slate-700/60 dark:bg-slate-900/80 dark:ring-slate-700/40">
                <header class="flex items-center justify-between">
                    <div>
                        <h3 class="text-lg font-semibold text-slate-800 dark:text-slate-100">رزروهای تور در انتظار تایید</h3>
                        <p class="text-sm text-slate-500 dark:text-slate-400">رسیدگی سریع به رزروهای تور و مدیریت هماهنگی‌ها.</p>
                    </div>
                </header>

                <div class="mt-5 space-y-4">
                    @forelse (data_get($pendingReservations, 'tours', []) as $reservation)
                        <div class="rounded-2xl border border-slate-100 bg-slate-50/60 p-4 shadow-sm transition hover:border-primary-200 hover:bg-white dark:border-slate-700 dark:bg-slate-900/70 dark:hover:border-primary-400/60 dark:hover:bg-slate-900">
                            <div class="flex flex-col gap-3">
                                <div class="flex items-center justify-between text-sm">
                                    <span class="font-semibold text-slate-700 dark:text-slate-100">{{ $reservation['entity'] ?? 'تور نامشخص' }}</span>
                                    <span class="text-xs text-slate-400 dark:text-slate-500">{{ $reservation['province'] ?? 'مبدا نامشخص' }}</span>
                                </div>
                                <div class="grid gap-2 text-xs text-slate-500 sm:grid-cols-2 dark:text-slate-300">
                                    <span>مسافر: <strong class="text-slate-700 dark:text-slate-100">{{ $reservation['guest_name'] ?? '-' }}</strong></span>
                                    <span>زمان ثبت: <strong class="text-slate-700 dark:text-slate-100">{{ $reservation['created_at'] ?? '-' }}</strong></span>
                                    <span>مبلغ: <strong class="text-slate-700 dark:text-slate-100">{{ number_format($reservation['final_price'] ?? 0) }} تومان</strong></span>
                                </div>
                                <div class="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
                                    <span>کد پیگیری: {{ $reservation['tracking_code'] ?? '---' }}</span>
                                    <div class="flex gap-2">
                                        <button
                                            wire:click="approveReservation('tour', {{ $reservation['id'] }})"
                                            wire:loading.attr="disabled"
                                            wire:target="approveReservation"
                                            class="inline-flex items-center gap-2 rounded-xl bg-success-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-success-600 dark:bg-success-600 dark:hover:bg-success-500"
                                        >
                                            <x-filament::icon icon="heroicon-o-check-circle" class="h-4 w-4" />
                                            تایید
                                        </button>
                                        <button
                                            wire:click="rejectReservation('tour', {{ $reservation['id'] }})"
                                            wire:loading.attr="disabled"
                                            wire:target="rejectReservation"
                                            class="inline-flex items-center gap-2 rounded-xl bg-danger-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-danger-600 dark:bg-danger-600 dark:hover:bg-danger-500"
                                        >
                                            <x-filament::icon icon="heroicon-o-x-circle" class="h-4 w-4" />
                                            رد
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    @empty
                        <div class="rounded-3xl border border-dashed border-slate-200 bg-slate-50 px-6 py-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-400">
                            رزروی در انتظار تایید وجود ندارد.
                        </div>
                    @endforelse
                </div>
            </div>
        </section>
    </div>
</x-filament-panels::page>

