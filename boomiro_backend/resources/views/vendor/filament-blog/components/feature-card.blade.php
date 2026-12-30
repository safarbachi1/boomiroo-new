@props(['post'])

<section class="group grid gap-10 overflow-hidden rounded-[48px] border border-slate-200/60 bg-gradient-to-br from-white via-slate-50/50 to-slate-100/30 p-5 text-slate-900 shadow-[0_30px_100px_rgba(0,0,0,0.08)] transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] hover:shadow-[0_45px_130px_rgba(21,157,155,0.25)] hover:-translate-y-2 hover:scale-[1.01] sm:grid-cols-[1.15fr_0.85fr]"
         data-motion="hero">
    <div class="relative min-h-[360px] overflow-hidden rounded-[42px] bg-gradient-to-br from-slate-100 to-slate-50">
        <div class="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/25 via-transparent to-[#159d9b]/15 transition-all duration-1000 group-hover:opacity-80"></div>
        <img src="{{ asset($post->featurePhoto) }}" alt="{{ $post->photo_alt_text }}"
             class="h-full w-full object-cover transition-all duration-[1400ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-115 group-hover:rotate-1">
        <div class="absolute inset-0 bg-gradient-to-tr from-[#159d9b]/0 via-transparent to-[#38bdf8]/0 opacity-0 transition-all duration-1000 group-hover:from-[#159d9b]/35 group-hover:to-[#38bdf8]/25 group-hover:opacity-100"></div>
        
        <!-- Enhanced floating elements -->
        <div class="absolute inset-0 opacity-0 transition-opacity duration-1000 group-hover:opacity-100">
            <div class="absolute top-8 right-8 h-4 w-4 rounded-full bg-white/50 animate-pulse"></div>
            <div class="absolute bottom-12 left-12 h-3 w-3 rounded-full bg-[#159d9b]/60 animate-pulse" style="animation-delay: 0.3s;"></div>
            <div class="absolute top-1/3 left-8 h-2 w-2 rounded-full bg-[#38bdf8]/70 animate-pulse" style="animation-delay: 0.7s;"></div>
            <div class="absolute bottom-1/4 right-1/4 h-1.5 w-1.5 rounded-full bg-white/70 animate-pulse" style="animation-delay: 1s;"></div>
        </div>
        
        <div class="absolute bottom-7 right-7 flex flex-wrap gap-3 opacity-0 transition-all duration-1000 group-hover:opacity-100 group-hover:translate-y-0 translate-y-5">
            @foreach ($post->categories as $category)
                <a href="{{ route('filamentblog.category.post', ['category' => $category->slug]) }}"
                   class="rounded-3xl bg-white/95 backdrop-blur-sm px-5 py-2 text-sm font-bold text-slate-900 shadow-2xl transition-all duration-500 hover:bg-[#159d9b] hover:text-white hover:scale-115 hover:shadow-3xl">
                    {{ $category->name }}
                </a>
            @endforeach
        </div>
    </div>

    <div class="flex flex-col justify-between rounded-[42px] border border-slate-200/60 bg-white/95 backdrop-blur-xl p-10 shadow-inner shadow-slate-100/50 transition-all duration-700 group-hover:shadow-slate-200/80 group-hover:bg-white">
        <div class="space-y-8">
            <div class="inline-flex items-center gap-3 rounded-full border border-slate-200 bg-slate-50/80 backdrop-blur-xl px-5 py-2 text-xs uppercase tracking-[0.5em] text-slate-700 font-bold transition-all duration-700 group-hover:border-[#159d9b] group-hover:bg-[#159d9b]/15 group-hover:text-[#159d9b] group-hover:scale-110 group-hover:shadow-lg">
                <span class="relative flex h-3 w-3">
                    <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#159d9b] opacity-75"></span>
                    <span class="relative inline-flex h-3 w-3 rounded-full bg-[#159d9b]"></span>
                </span>
                جدیدترین مقاله بومیرو
            </div>
            <a href="{{ route('filamentblog.post.show', ['post' => $post->slug]) }}"
               class="block text-4xl font-black leading-tight text-slate-900 transition-all duration-700 group-hover:text-[#159d9b] group-hover:translate-x-3 group-hover:scale-105 sm:text-5xl">
                {{ $post->title }}
            </a>
            <p class="text-base leading-relaxed text-slate-700 transition-colors duration-700 group-hover:text-slate-900">
                {!! Str::limit($post->sub_title, 240) !!}
            </p>
        </div>

        <div class="mt-10 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div class="flex items-center gap-5">
                <span class="inline-flex h-20 w-20 items-center justify-center overflow-hidden rounded-[28px] border border-slate-200 bg-slate-50 shadow-lg transition-all duration-700 group-hover:border-[#159d9b] group-hover:shadow-xl group-hover:shadow-[#159d9b]/30 group-hover:scale-110">
                    <img src="{{ $post->user->avatar }}" alt="{{ $post->user->name() }}" class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110">
                    <div class="absolute inset-0 rounded-[28px] bg-gradient-to-br from-[#159d9b]/0 to-[#38bdf8]/0 opacity-0 transition-opacity duration-500 group-hover:from-[#159d9b]/20 group-hover:to-[#38bdf8]/20 group-hover:opacity-100"></div>
                </span>
                <div>
                    <p class="text-lg font-black text-slate-900 transition-colors duration-500 group-hover:text-[#159d9b]">{{ $post->user->name() }}</p>
                    <p class="text-sm text-slate-600 font-semibold">{{ $post->formattedPublishedDate() }}</p>
                </div>
            </div>

            {{-- <div class="flex flex-wrap items-center gap-4 text-sm text-slate-600">
                @if($post->reading_time ?? false)
                    <span class="rounded-3xl border border-slate-200 bg-slate-50/80 backdrop-blur-xl px-4 py-2 font-semibold transition-all duration-500 group-hover:border-[#159d9b] group-hover:bg-[#159d9b]/10 group-hover:text-[#159d9b]">
                        زمان مطالعه {{ $post->reading_time }} دقیقه
                    </span>
                @endif
                <span class="rounded-3xl border border-slate-200 bg-slate-50/80 backdrop-blur-xl px-4 py-2 font-semibold transition-all duration-500 group-hover:border-[#159d9b] group-hover:bg-[#159d9b]/10 group-hover:text-[#159d9b]">
                    بازدید {{ $post->views ?? 'جدید' }}
                </span>
            </div> --}}

            <a href="{{ route('filamentblog.post.show', ['post' => $post->slug]) }}"
               class="group/btn relative inline-flex items-center gap-3 rounded-[28px] bg-gradient-to-r from-[#159d9b] to-[#13b3b1] px-8 py-4 text-base font-black text-white shadow-xl shadow-[#159d9b]/50 transition-all duration-700 hover:shadow-2xl hover:shadow-[#159d9b]/70 hover:scale-110 hover:-translate-y-2"
               data-motion-hover="lift">
                <span class="relative z-10 transition-transform duration-500 group-hover/btn:translate-x-2">مطالعه کامل مقاله</span>
                <svg xmlns="http://www.w3.org/2000/svg" class="relative z-10 h-5 w-5 transition-transform duration-500 group-hover/btn:translate-x-2 group-hover/btn:-translate-y-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 5h10v10M5 19 19 5"/>
                </svg>
                <div class="absolute inset-0 rounded-[28px] bg-gradient-to-r from-white/0 to-white/0 opacity-0 transition-opacity duration-500 group-hover/btn:from-white/25 group-hover/btn:to-white/15 group-hover/btn:opacity-100"></div>
            </a>
        </div>
    </div>
</section>
