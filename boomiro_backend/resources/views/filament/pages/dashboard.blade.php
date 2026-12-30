<x-filament-panels::page>
    <div class="flex flex-col gap-6">
        <section
            class="relative overflow-hidden rounded-[32px] border border-primary-200 bg-gradient-to-br from-primary-500 via-primary-600 to-primary-800 p-8 text-white shadow-2xl"
        >
            <div class="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/10 blur-3xl"></div>
            <div class="absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-amber-300/30 blur-2xl"></div>
            <div class="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.12),_transparent_60%)]"></div>

            <div class="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                <div class="max-w-2xl space-y-3">
                    <span class="inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-1 text-xs font-semibold tracking-widest text-white/90">
                        <x-filament::icon icon="heroicon-o-sparkles" class="h-4 w-4" />
                        داشبورد مدیریتی
                    </span>
                    <h1 class="text-3xl font-bold leading-tight md:text-4xl">
                        نمای کلی کسب‌وکار بومیرو
                    </h1>
                    <p class="text-sm text-white/80 md:text-base">
                        شاخص‌های حیاتی را دنبال کنید، روند درآمد و رزرو را تحلیل کنید و ترکیب کاربران را در یک نگاه زیر نظر داشته باشید.
                    </p>
                </div>

                <div class="flex flex-col items-start gap-3 md:items-end">
                    <span class="inline-flex items-center gap-2 rounded-2xl border border-white/30 bg-white/15 px-4 py-2 text-xs font-semibold text-white shadow-sm backdrop-blur">
                        <x-filament::icon icon="heroicon-o-adjustments-horizontal" class="h-4 w-4" />
                        فیلتر فعال: همه کاربران
                    </span>
                    <span class="text-xs text-white/70">
                        داده‌ها هر ۱۰ دقیقه به‌روزرسانی می‌شوند.
                    </span>
                </div>
            </div>
        </section>

        <div class="grid gap-6">
            <x-filament-panels::widgets
                :columns="$this->getColumns()"
                :widgets="$this->getWidgets()"
            />
        </div>
    </div>
</x-filament-panels::page>
