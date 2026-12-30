@props(['categories'])

@php
    $maxPostCount = max(1, (int) $categories->max('posts_count'));
@endphp

<div x-data="{ showAll: false }"
     class="relative overflow-hidden rounded-[28px] border border-slate-200 bg-white p-5 text-right text-slate-900 shadow-lg shadow-slate-200/70 backdrop-blur-xl"
     data-motion="fade-up"
     data-motion-delay="0.08">

    <div class="rounded-2xl border border-slate-100 bg-gradient-to-l from-teal-50 to-cyan-50 p-4 text-sm text-slate-700">
        <p class="text-xs uppercase tracking-[0.4em] text-slate-500">Categories</p>
        <div class="mt-2 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-700">
            <span class="rounded-full bg-white px-3 py-1 text-slate-700">زندگی محلی</span>
            <span class="rounded-full bg-white px-3 py-1 text-slate-700">مسیرهای طبیعت</span>
            <span class="rounded-full bg-white px-3 py-1 text-slate-700">برنامه سفر</span>
        </div>
    </div>

    <h3 class="mt-5 text-lg font-bold">کاوش براساس موضوع</h3>
    <p class="mt-1 text-sm text-slate-500">دسته‌بندی‌های پرخواننده مجله بومیرو</p>

    <div class="mt-5 space-y-2.5">
        @foreach($categories->take(8) as $category)
            @php
                $progress = round(($category->posts_count / $maxPostCount) * 100);
            @endphp
            <a href="{{ route('filamentblog.category.post', $category->slug) }}"
               class="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-900 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#159d9b]/60 hover:bg-slate-50"
               data-motion-hover="lift">
                <div>
                    <p class="text-base font-semibold text-slate-900 group-hover:text-[#159d9b]">{{ $category->name }}</p>
                    <div class="mt-1 flex items-center gap-2 text-xs text-slate-600">
                        <span class="inline-flex h-1.5 w-24 overflow-hidden rounded-full bg-slate-200">
                            <span class="block h-full rounded-full bg-gradient-to-l from-[#159d9b] to-[#2dd4bf]" style="width: {{ $progress }}%"></span>
                        </span>
                        <span>{{ $category->posts_count }} مطلب</span>
                    </div>
                </div>
                <span class="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-slate-100 text-[13px] text-slate-700 transition group-hover:bg-[#159d9b]/20 group-hover:text-[#159d9b]">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path stroke-linecap="round" stroke-linejoin="round" d="m9 5 7 7-7 7"/>
                    </svg>
                </span>
            </a>
        @endforeach
    </div>

    @if($categories->count() > 8)
        <div x-show="showAll"
             x-transition.scale.origin.top
             class="mt-3 space-y-2.5"
             x-cloak>
            @foreach($categories->skip(8) as $category)
                @php
                    $progress = round(($category->posts_count / $maxPostCount) * 100);
                @endphp
                <a href="{{ route('filamentblog.category.post', $category->slug) }}"
                   class="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-900 transition-all	duration-300 hover:-translate-y-0.5 hover:border-[#159d9b]/60 hover:bg-slate-50">
                    <div>
                        <p class="text-base font-semibold text-slate-900 group-hover:text-[#159d9b]">{{ $category->name }}</p>
                        <div class="mt-1 flex items-center gap-2 text-xs text-slate-600">
                            <span class="inline-flex h-1.5 w-24 overflow-hidden rounded-full bg-slate-200">
                                <span class="block h-full rounded-full bg-gradient-to-l from-[#159d9b] to-[#2dd4bf]" style="width: {{ $progress }}%"></span>
                            </span>
                            <span>{{ $category->posts_count }} مطلب</span>
                        </div>
                    </div>
                    <span class="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-slate-100 text-[13px] text-slate-700 transition group-hover:bg-[#159d9b]/20 group-hover:text-[#159d9b]">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                            <path stroke-linecap="round" stroke-linejoin="round" d="m9 5 7 7-7 7"/>
                        </svg>
                    </span>
                </a>
            @endforeach
        </div>

        <button type="button"
                @click="showAll = !showAll"
                class="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-[#159d9b]/60 bg-slate-50 py-3 text-sm font-semibold text-slate-900 transition hover:bg-[#159d9b]/15">
            <span x-text="showAll ? 'بستن دسته‌بندی‌ها' : 'مشاهده همه دسته‌بندی‌ها'"></span>
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" :class="showAll ? 'rotate-180' : ''" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="m6 9 6 6 6-6"/>
            </svg>
        </button>
    @endif
</div>
