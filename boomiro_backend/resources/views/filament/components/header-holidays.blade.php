@php
// اگر تاریخ قمری و میلادی را در کنترلر هم آماده کرده‌ای:
$gregorianDate = \Carbon\Carbon::now()->translatedFormat('F j, Y');
$hijriDate = $hijriDate ?? \Ariaieboy\Jalali\Jalali::now()->toCarbon()->format('Y-m-d'); // باید با پکیج مناسب تبدیل شود
@endphp

<div x-data="{ open: false }" class="relative group">
    <!-- دکمه آیکون -->
    <div
        @click="open = !open"
        @mouseenter="open = true"
        @mouseleave="open = false"
        class="w-9 h-9 flex items-center justify-center bg-primary-800 text-white rounded-full shadow cursor-pointer  transition hover:bg-amber-600"
        title="مشاهده مناسبت امروز">
        <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24"
            stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M8 7V3m8 4V3m-9 8h10m-9 4h6m-7 4h8m2-18h-1a2 2 0 00-2 2v1H7V3a2 2 0 00-2-2H4a2 2 0 00-2 2v18a2 2 0 002 2h16a2 2 0 002-2V5a2 2 0 00-2-2z" />
        </svg>
    </div>

    <!-- کارت مناسبت -->
    <div
        x-show="open"
        x-transition
        @click.away="open = false"
        class="absolute z-50 top-full mt-2 right-0 w-72 bg-white dark:bg-gray-800 border border-gray-200 p-[1px] bg-gradient-to-br from-amber-500 to-primary-500 dark:border-gray-700 rounded-lg shadow-xl p-4">
        <div class="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
            <div class="mb-2">
                <p class="text-xs font-semibold text-gray-500 dark:text-gray-400">مناسبت امروز</p>
                <p class="text-sm font-bold text-gray-900 dark:text-white">{{ $formattedDate }}</p>
            </div>

            <div class="text-sm text-gray-800 dark:text-gray-100 leading-snug mb-2">
                <ul class="list-disc list-inside">
                    @if(!empty($holidays['events']) && count($holidays['events']) > 0 && isset($holidays['events'][0]['description']))
                    <li>{{ $holidays['events'][0]['description'] }}</li>
                    @else
                    <li class="text-gray-500 dark:text-gray-400">هیچ مناسبتی برای امروز وجود ندارد.</li>
                    @endif
                </ul>
            </div>

            <hr class="my-2 border-gray-300 dark:border-gray-600">

            <div class="text-xs text-gray-600 dark:text-gray-400 space-y-1 text-right">
                <div><strong>میلادی:</strong> {{ $gregorianDate }}</div>
            </div>
        </div>

    </div>
</div>