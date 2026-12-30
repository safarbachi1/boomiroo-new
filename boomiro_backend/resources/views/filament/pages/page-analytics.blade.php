<x-filament-panels::page>
    <div class="space-y-6">
        <div class="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
                <h2 class="text-xl font-bold text-gray-950 dark:text-white">
                    آمار بازدید صفحات (Google Analytics)
                </h2>
                <p class="text-sm text-gray-500 dark:text-gray-400">
                    داده‌های {{ $period_days }} روز گذشته از GA4
                    @if ($measurement_id)
                        — Measurement ID: <span class="font-mono">{{ $measurement_id }}</span>
                    @endif
                </p>
            </div>
        </div>

        @if ($error)
            <div class="rounded-xl border border-warning-300 bg-warning-50 p-4 text-sm text-warning-800 dark:border-warning-600 dark:bg-warning-950 dark:text-warning-200">
                {{ $error }}
            </div>
        @endif

        <div class="grid gap-4 md:grid-cols-2">
            <div class="rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-950/5 dark:bg-gray-900 dark:ring-white/10">
                <div class="text-sm text-gray-500 dark:text-gray-400">بازدید صفحات</div>
                <div class="mt-1 text-3xl font-bold text-primary-600 dark:text-primary-400">
                    {{ number_format($total_page_views) }}
                </div>
            </div>
            <div class="rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-950/5 dark:bg-gray-900 dark:ring-white/10">
                <div class="text-sm text-gray-500 dark:text-gray-400">کاربران فعال</div>
                <div class="mt-1 text-3xl font-bold text-success-600 dark:text-success-400">
                    {{ number_format($total_active_users) }}
                </div>
            </div>
        </div>

        <div class="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-gray-950/5 dark:bg-gray-900 dark:ring-white/10">
            <div class="border-b border-gray-200 px-4 py-3 dark:border-white/10">
                <h3 class="font-semibold text-gray-950 dark:text-white">پربازدیدترین صفحات</h3>
            </div>
            <div class="overflow-x-auto">
                <table class="w-full whitespace-nowrap text-sm text-gray-700 dark:text-gray-200">
                    <thead class="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-white/5 dark:text-gray-400">
                        <tr>
                            <th class="px-4 py-3 text-right">عنوان صفحه</th>
                            <th class="px-4 py-3 text-right">آدرس</th>
                            <th class="px-4 py-3 text-right">تعداد بازدید</th>
                        </tr>
                    </thead>
                    <tbody>
                        @forelse ($pages as $page)
                            <tr class="border-t border-gray-100 dark:border-white/5" wire:key="page-{{ $loop->index }}">
                                <td class="px-4 py-2">{{ $page['pageTitle'] ?? '—' }}</td>
                                <td class="px-4 py-2 font-mono text-xs">{{ $page['fullPageUrl'] ?? '—' }}</td>
                                <td class="px-4 py-2 font-bold text-success-600 dark:text-success-400">
                                    {{ number_format($page['screenPageViews'] ?? 0) }}
                                </td>
                            </tr>
                        @empty
                            <tr>
                                <td colspan="3" class="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                                    داده‌ای برای نمایش وجود ندارد.
                                </td>
                            </tr>
                        @endforelse
                    </tbody>
                </table>
            </div>
        </div>

        <div class="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-gray-950/5 dark:bg-gray-900 dark:ring-white/10">
            <div class="border-b border-gray-200 px-4 py-3 dark:border-white/10">
                <h3 class="font-semibold text-gray-950 dark:text-white">منابع ارجاع (Referrers)</h3>
            </div>
            <div class="overflow-x-auto">
                <table class="w-full whitespace-nowrap text-sm text-gray-700 dark:text-gray-200">
                    <thead class="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-white/5 dark:text-gray-400">
                        <tr>
                            <th class="px-4 py-3 text-right">منبع</th>
                            <th class="px-4 py-3 text-right">تعداد بازدید</th>
                        </tr>
                    </thead>
                    <tbody>
                        @forelse ($referrers as $referrer)
                            <tr class="border-t border-gray-100 dark:border-white/5" wire:key="referrer-{{ $loop->index }}">
                                <td class="px-4 py-2">{{ $referrer['pageReferrer'] ?: '(direct)' }}</td>
                                <td class="px-4 py-2 font-bold text-primary-600 dark:text-primary-400">
                                    {{ number_format($referrer['screenPageViews'] ?? 0) }}
                                </td>
                            </tr>
                        @empty
                            <tr>
                                <td colspan="2" class="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                                    داده‌ای برای نمایش وجود ندارد.
                                </td>
                            </tr>
                        @endforelse
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</x-filament-panels::page>
