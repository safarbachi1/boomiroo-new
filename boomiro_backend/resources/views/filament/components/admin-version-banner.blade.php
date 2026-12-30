@php
    $dashboardPath = $dashboardPath ?? rtrim(parse_url(\App\Filament\Pages\Dashboard::getUrl(), PHP_URL_PATH) ?: '/admin', '/');
@endphp

<div
    x-data="{
        open: false,
        isDashboard: false,
        dashboardPath: @js($dashboardPath),
        checkDashboard() {
            const path = window.location.pathname.replace(/\/$/, '') || '/';
            this.isDashboard = path === this.dashboardPath;
        },
    }"
    x-init="checkDashboard()"
    x-on:livewire:navigated.window="checkDashboard()"
    x-show="isDashboard"
    x-cloak
    class="me-3 flex items-center"
>
    <div class="flex items-center gap-2 rounded-full border border-primary-200/80 bg-gradient-to-l from-primary-50 to-white px-3 py-1.5 text-xs shadow-sm dark:border-primary-500/30 dark:from-primary-950/40 dark:to-slate-900">
        <span class="relative flex h-2 w-2">
            <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary-400 opacity-75"></span>
            <span class="relative inline-flex h-2 w-2 rounded-full bg-primary-500"></span>
        </span>

        <span class="hidden font-semibold text-primary-800 dark:text-primary-100 sm:inline">
            ورژن جدید ادمین پنل
        </span>

        <button
            type="button"
            @click="open = true"
            class="rounded-full bg-primary-600 px-2.5 py-0.5 text-[11px] font-bold text-white transition hover:bg-primary-700"
        >
            بیشتر
        </button>
    </div>

    <div
        x-show="open"
        x-transition.opacity
        class="fixed inset-0 z-[80] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
        style="display: none;"
        @keydown.escape.window="open = false"
    >
        <div
            @click.outside="open = false"
            x-show="open"
            x-transition
            class="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-primary-200/60 bg-white shadow-2xl dark:border-primary-500/30 dark:bg-slate-900"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-version-modal-title"
        >
            <div class="bg-gradient-to-br from-[#159d9b] via-primary-700 to-primary-900 px-6 py-5 text-white">
                <button
                    type="button"
                    @click="open = false"
                    class="absolute end-4 top-4 rounded-xl p-1 text-white/80 transition hover:bg-white/15 hover:text-white"
                    aria-label="بستن"
                >
                    <x-filament::icon icon="heroicon-o-x-mark" class="h-5 w-5" />
                </button>
                <p class="text-[10px] uppercase tracking-[0.35em] text-white/70">به‌روزرسانی‌ها</p>
                <h2 id="admin-version-modal-title" class="mt-1 text-xl font-bold">ورژن جدید ادمین پنل</h2>
                <p class="mt-1 text-sm text-white/85">به‌روزرسانی‌های اخیر برای مدیریت سریع‌تر محتوای سایت</p>
            </div>

            <div class="space-y-4 px-6 py-5">
                <article class="rounded-2xl border border-primary-200/70 bg-primary-50/50 p-4 dark:border-primary-500/30 dark:bg-primary-500/10">
                    <div class="mb-2 flex items-center gap-2">
                        <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-white">
                            <x-filament::icon icon="heroicon-o-home-modern" class="h-5 w-5" />
                        </span>
                        <h3 class="font-bold text-slate-800 dark:text-slate-100">مدیریت صفحه اصلی</h3>
                    </div>
                    <p class="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        صفحه اختصاصی برای پیکربندی داده <code class="rounded bg-white px-1 text-xs dark:bg-slate-800">/api/home</code>:
                        بنرها، اقامتگاه‌ها، تورها، نظرات و بلاگ — با پیش‌نمایش زنده، ترتیب دستی (Drag &amp; Drop)، فیلتر استان/شهر و مدیریت کش API.
                    </p>
                    @if ($canAccessHomePageManager ?? false)
                        <a
                            href="{{ $homePageManagerUrl }}"
                            wire:navigate
                            @click="open = false"
                            class="mt-3 inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-700"
                        >
                            <x-filament::icon icon="heroicon-o-arrow-top-right-on-square" class="h-4 w-4" />
                            ورود به مدیریت صفحه اصلی
                        </a>
                    @else
                        <p class="mt-2 text-xs text-slate-500">این بخش فقط برای مدیر کل (Super Admin) در دسترس است.</p>
                    @endif
                </article>

                <div class="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-700 dark:bg-slate-800/50">
                    <h3 class="mb-3 text-sm font-bold text-slate-800 dark:text-slate-100">۷ مورد به‌روزرسانی این ورژن</h3>
                    <ul class="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                        <li class="flex items-start gap-2">
                            <span class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary-100 text-[10px] font-bold text-primary-700 dark:bg-primary-500/20 dark:text-primary-200">۱</span>
                            <span><strong class="text-slate-800 dark:text-slate-100">اعلامیه خودکار:</strong> هر ۵ اقامتگاه جدید در هر استان و هر تور جدید؛ API <code class="rounded bg-white px-1 text-xs dark:bg-slate-900">/api/notifications</code> و ویجت فعال/غیرفعال در لیست اقامتگاه‌ها و تورها</span>
                        </li>
                        <li class="flex items-start gap-2">
                            <span class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary-100 text-[10px] font-bold text-primary-700 dark:bg-primary-500/20 dark:text-primary-200">۲</span>
                            <span><strong class="text-slate-800 dark:text-slate-100">خروجی اکسل اقامتگاه:</strong> افزودن ستون بومبان به فایل Excel</span>
                        </li>
                        <li class="flex items-start gap-2">
                            <span class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary-100 text-[10px] font-bold text-primary-700 dark:bg-primary-500/20 dark:text-primary-200">۳</span>
                            <span><strong class="text-slate-800 dark:text-slate-100">پروفایل سرشاخه:</strong> صفحه‌بندی اقامتگاه‌ها و لینک «مشاهده همه» با فیلتر استان / بومبان</span>
                        </li>
                        <li class="flex items-start gap-2">
                            <span class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary-100 text-[10px] font-bold text-primary-700 dark:bg-primary-500/20 dark:text-primary-200">۴</span>
                            <span><strong class="text-slate-800 dark:text-slate-100">خروجی اکسل مسافران:</strong> طول و عرض جغرافیایی، استان و شهر (بر اساس آخرین سطح ثبت‌شده)</span>
                        </li>
                        <li class="flex items-start gap-2">
                            <span class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary-100 text-[10px] font-bold text-primary-700 dark:bg-primary-500/20 dark:text-primary-200">۵</span>
                            <span><strong class="text-slate-800 dark:text-slate-100">ثبت اقامتگاه (پنل):</strong> حذف سقف ۲۰ نفر ظرفیت؛ متراژ زیربنا و محوطه اختیاری</span>
                        </li>
                        <li class="flex items-start gap-2">
                            <span class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary-100 text-[10px] font-bold text-primary-700 dark:bg-primary-500/20 dark:text-primary-200">۶</span>
                            <span><strong class="text-slate-800 dark:text-slate-100">وب‌سرویس ثبت اقامتگاه:</strong> همان قوانین ظرفیت و متراژ در API مراحل ثبت اعمال شد</span>
                        </li>
                        <li class="flex items-start gap-2">
                            <span class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary-100 text-[10px] font-bold text-primary-700 dark:bg-primary-500/20 dark:text-primary-200">۷</span>
                            <span><strong class="text-slate-800 dark:text-slate-100">API صفحه اصلی:</strong> سرعت بهتر و حذف اقامتگاه‌های پیش‌نویس / تاییدنشده از خروجی <code class="rounded bg-white px-1 text-xs dark:bg-slate-900">/api/home</code></span>
                        </li>
                    </ul>
                </div>

                <ul class="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                    <li class="flex items-start gap-2">
                        <x-filament::icon icon="heroicon-o-check-circle" class="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                        <span>پیش‌نمایش JSON همان خروجی API برای هماهنگی با تیم فرانت</span>
                    </li>
                    <li class="flex items-start gap-2">
                        <x-filament::icon icon="heroicon-o-check-circle" class="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                        <span>راهنمای تعاملی داخل پنل برای گردش کار ذخیره → کش → انتشار</span>
                    </li>
                    <li class="flex items-start gap-2">
                        <x-filament::icon icon="heroicon-o-check-circle" class="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                        <span>ویرایش سریع‌تر بخش‌ها بدون بارگذاری مجدد کل صفحه</span>
                    </li>
                </ul>
            </div>

            <div class="border-t border-slate-200 px-6 py-4 dark:border-slate-700">
                <button
                    type="button"
                    @click="open = false"
                    class="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                    متوجه شدم
                </button>
            </div>
        </div>
    </div>
</div>
