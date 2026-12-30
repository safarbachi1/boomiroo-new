@props([
    'categories',
    'title' => 'دسته‌بندی‌ها',
    'variant' => 'grid',
    'showLink' => true,
])

@php
    $renderableCategories = $variant === 'compact'
        ? $categories->take(6)
        : $categories;
@endphp

<div {{ $attributes->class('overflow-hidden rounded-[32px] border border-white/10 bg-white/5 text-white shadow-[0_20px_60px_rgba(2,6,23,0.45)] backdrop-blur-2xl') }}
     data-motion="fade-up">
    <div class="flex flex-col gap-4 border-b border-white/10 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
            <p class="text-xs uppercase tracking-[0.4em] text-white/60">Explore</p>
            <h3 class="text-xl font-semibold text-white">{{ $title }}</h3>
        </div>

        @if($showLink)
            <a href="{{ route('filamentblog.post.all') }}"
               class="inline-flex items-center gap-2 rounded-2xl border border-white/20 px-4 py-2 text-sm font-semibold text-white/80 transition hover:border-[#9ef0ea] hover:text-[#9ef0ea]">
                مشاهده همه
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6m0 0H9m9 0v9"/>
                </svg>
            </a>
        @endif
    </div>

    <div @class([
        'px-4 sm:px-6 py-5 gap-3',
        'grid sm:grid-cols-2' => $variant === 'grid',
        'flex flex-col divide-y divide-white/5' => $variant === 'compact',
    ])>
        @foreach($renderableCategories as $category)
            <a href="{{ route('filamentblog.category.post', ['category' => $category->slug]) }}"
               data-motion-hover="tilt"
               class="group flex items-center justify-between rounded-2xl border border-white/0 px-4 py-3 transition hover:border-white/20 hover:bg-white/5">
                <div>
                    <p class="text-base font-semibold text-white group-hover:text-[#9ef0ea]">{{ $category->name }}</p>
                    <p class="text-xs text-white/50">حدود {{ $category->posts_count ?? '...' }} مطلب</p>
                </div>
                <span class="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-white transition group-hover:bg-[#159d9b]">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path stroke-linecap="round" stroke-linejoin="round" d="m9 5 7 7-7 7"/>
                    </svg>
                </span>
            </a>
        @endforeach
    </div>
</div>

