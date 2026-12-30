@props([
    'passengers' => collect(),
    'users' => collect(),
])

@php
    $total = $passengers->count() + $users->count();
@endphp

<div class="space-y-3 text-start" dir="rtl">
    <p class="text-sm font-medium text-gray-700 dark:text-gray-300">
        جمع کل: <span class="text-primary-600 dark:text-primary-400">{{ $total }}</span> نفر
    </p>

    @if($passengers->isNotEmpty())
        <div
            x-data="{ open: false }"
            class="overflow-hidden rounded-xl border border-gray-200 bg-gray-50/80 dark:border-white/10 dark:bg-gray-800/50"
        >
            <button
                type="button"
                @click="open = !open"
                class="flex w-full items-center justify-between gap-2 px-4 py-3 text-right transition hover:bg-gray-100/80 dark:hover:bg-gray-700/50"
            >
                <span class="flex items-center gap-2 font-medium text-gray-900 dark:text-white">
                    <x-filament::icon icon="heroicon-o-user-group" class="h-5 w-5 text-gray-500 dark:text-gray-400" />
                    مسافران / مخاطبان ({{ $passengers->count() }} نفر)
                </span>
                <span class="inline-block transition-transform" :class="{ 'rotate-180': open }">
                    <x-filament::icon icon="heroicon-o-chevron-down" class="h-5 w-5 shrink-0 text-gray-500 dark:text-gray-400" />
                </span>
            </button>
            <div
                x-show="open"
                x-transition:enter="transition ease-out duration-200"
                x-transition:enter-start="opacity-0 -translate-y-1"
                x-transition:enter-end="opacity-100 translate-y-0"
                x-transition:leave="transition ease-in duration-150"
                x-transition:leave-start="opacity-100 translate-y-0"
                x-transition:leave-end="opacity-0 -translate-y-1"
                x-cloak
                class="border-t border-gray-200 dark:border-white/10"
            >
                <div class="max-h-52 overflow-y-auto overflow-x-hidden p-2">
                    <ul class="space-y-1">
                        @foreach($passengers as $p)
                            <li
                                class="flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm transition hover:bg-white/80 dark:hover:bg-gray-700/50"
                            >
                                <span class="min-w-0 truncate font-medium text-gray-900 dark:text-white">
                                    {{ $p->full_name ?? '—' }}
                                </span>
                                <span class="shrink-0 text-xs text-gray-500 dark:text-gray-400" dir="ltr">
                                    {{ $p->mobile ?? '—' }}
                                </span>
                            </li>
                        @endforeach
                    </ul>
                </div>
            </div>
        </div>
    @endif

    @if($users->isNotEmpty())
        <div
            x-data="{ open: false }"
            class="overflow-hidden rounded-xl border border-gray-200 bg-gray-50/80 dark:border-white/10 dark:bg-gray-800/50"
        >
            <button
                type="button"
                @click="open = !open"
                class="flex w-full items-center justify-between gap-2 px-4 py-3 text-right transition hover:bg-gray-100/80 dark:hover:bg-gray-700/50"
            >
                <span class="flex items-center gap-2 font-medium text-gray-900 dark:text-white">
                    <x-filament::icon icon="heroicon-o-users" class="h-5 w-5 text-gray-500 dark:text-gray-400" />
                    کاربران سامانه ({{ $users->count() }} نفر)
                </span>
                <span class="inline-block transition-transform" :class="{ 'rotate-180': open }">
                    <x-filament::icon icon="heroicon-o-chevron-down" class="h-5 w-5 shrink-0 text-gray-500 dark:text-gray-400" />
                </span>
            </button>
            <div
                x-show="open"
                x-transition:enter="transition ease-out duration-200"
                x-transition:enter-start="opacity-0 -translate-y-1"
                x-transition:enter-end="opacity-100 translate-y-0"
                x-transition:leave="transition ease-in duration-150"
                x-transition:leave-start="opacity-100 translate-y-0"
                x-transition:leave-end="opacity-0 -translate-y-1"
                x-cloak
                class="border-t border-gray-200 dark:border-white/10"
            >
                <div class="max-h-52 overflow-y-auto overflow-x-hidden p-2">
                    <ul class="space-y-1">
                        @foreach($users as $u)
                            <li
                                class="flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm transition hover:bg-white/80 dark:hover:bg-gray-700/50"
                            >
                                <span class="min-w-0 truncate font-medium text-gray-900 dark:text-white">
                                    {{ $u->name ?? '—' }}
                                </span>
                                <span class="shrink-0 text-xs text-gray-500 dark:text-gray-400" dir="ltr">
                                    {{ $u->mobile ?? '—' }}
                                </span>
                            </li>
                        @endforeach
                    </ul>
                </div>
            </div>
        </div>
    @endif
</div>
