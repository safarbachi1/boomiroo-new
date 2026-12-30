@props(['post'])

<article class="group flex h-full flex-col overflow-hidden rounded-[32px] border border-slate-200/60 bg-white p-3 text-slate-900 shadow-[0_20px_60px_rgba(0,0,0,0.08)] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] hover:shadow-[0_35px_90px_rgba(21,157,155,0.2)] hover:-translate-y-2 hover:scale-[1.01]"
         data-motion="fade-up"
         data-motion-hover="lift">
    <div class="relative h-48 overflow-hidden rounded-[28px] bg-gradient-to-br from-slate-100 to-slate-50">
        <div class="absolute inset-0 bg-gradient-to-b from-transparent via-slate-100/15 to-slate-100/70 transition-all duration-700 group-hover:opacity-60"></div>
        <img src="{{ asset($post->featurePhoto) }}" alt="{{ $post->photo_alt_text }}"
             class="h-full w-full object-cover transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-115 group-hover:rotate-1">
        <div class="absolute inset-0 bg-gradient-to-tr from-[#159d9b]/0 via-transparent to-[#38bdf8]/0 opacity-0 transition-all duration-700 group-hover:from-[#159d9b]/25 group-hover:to-[#38bdf8]/25 group-hover:opacity-100"></div>
        
        <!-- Floating elements for tourism feel -->
        <div class="absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100 pointer-events-none">
            <div class="absolute top-4 right-4 h-2 w-2 rounded-full bg-white/40 animate-pulse"></div>
            <div class="absolute bottom-6 left-6 h-1.5 w-1.5 rounded-full bg-[#159d9b]/50 animate-pulse" style="animation-delay: 0.5s;"></div>
            <div class="absolute top-1/2 left-4 h-1 w-1 rounded-full bg-[#38bdf8]/60 animate-pulse" style="animation-delay: 1s;"></div>
        </div>

        <div class="absolute top-3 right-3 flex flex-wrap gap-1.5 opacity-0 transition-all duration-700 group-hover:opacity-100 group-hover:translate-y-0 -translate-y-2">
            @foreach ($post->categories as $category)
                <a href="{{ route('filamentblog.category.post', ['category' => $category->slug]) }}"
                   class="relative z-20 rounded-xl bg-white/95 backdrop-blur-sm px-2.5 py-1 text-xs font-bold text-slate-900 shadow-lg transition-all duration-500 hover:bg-[#159d9b] hover:text-white hover:scale-105 hover:shadow-xl">
                        {{ $category->name }}
                </a>
            @endforeach
        </div>

        <div class="absolute bottom-3 left-3 flex flex-wrap gap-1.5 text-xs text-slate-700 transition-all duration-700 group-hover:translate-y-0 translate-y-2 opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto">
            <span class="inline-flex items-center gap-1 rounded-xl bg-white/95 backdrop-blur-sm px-2.5 py-1.5 shadow-lg transition-all duration-500 hover:bg-[#159d9b] hover:text-white hover:scale-105">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6l3 3"/>
                </svg>
                {{ $post->formattedPublishedDate() }}
            </span>
            @if($post->reading_time ?? false)
                <span class="rounded-xl bg-white/95 backdrop-blur-sm px-2.5 py-1.5 shadow-lg transition-all duration-500 hover:bg-[#159d9b] hover:text-white hover:scale-105">
                    {{ $post->reading_time }} دقیقه
                </span>
            @endif
        </div>
    </div>

    <div class="flex flex-1 flex-col justify-between p-4">
        <div class="space-y-3">
            <a href="{{ route('filamentblog.post.show', ['post' => $post->slug]) }}"
               class="block text-lg font-black leading-snug text-slate-900 transition-all duration-500 group-hover:text-[#159d9b] group-hover:translate-x-1 group-hover:scale-105"
               title="{{ $post->title }}">
                {{ $post->title }}
            </a>
            <p class="line-clamp-2 text-sm leading-relaxed text-slate-700 transition-colors duration-500 group-hover:text-slate-900">
                {{ Str::limit($post->sub_title, 120) }}
            </p>
        </div>

        <div class="mt-4 flex items-center justify-between gap-3">
            <div class="flex items-center gap-2.5 transition-transform duration-500 group-hover:translate-x-1">
                <span class="relative inline-flex h-10 w-10 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 transition-all duration-500 group-hover:border-[#159d9b] group-hover:shadow-lg group-hover:shadow-[#159d9b]/25 group-hover:scale-110">
                    <img src="{{ $post->user->avatar }}" alt="{{ $post->user->name() }}" class="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110">
                    <div class="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#159d9b]/0 to-[#38bdf8]/0 opacity-0 transition-opacity duration-500 group-hover:from-[#159d9b]/20 group-hover:to-[#38bdf8]/20 group-hover:opacity-100"></div>
                </span>
                <div class="text-xs">
                    <p class="font-bold text-slate-900 transition-colors duration-500 group-hover:text-[#159d9b]">{{ $post->user->name() }}</p>
                    <p class="text-slate-600 font-semibold">نویسنده</p>
                </div>
            </div>

            <a href="{{ route('filamentblog.post.show', ['post' => $post->slug]) }}"
               class="group/btn relative inline-flex items-center gap-1.5 rounded-2xl bg-gradient-to-r from-slate-100 to-slate-50 px-4 py-2 text-sm font-bold text-slate-900 shadow-md transition-all duration-500 hover:from-[#159d9b] hover:to-[#13b3b1] hover:text-white hover:shadow-lg hover:shadow-[#159d9b]/40 hover:scale-105 hover:-translate-y-0.5">
                <span class="relative z-10 transition-transform duration-300 group-hover/btn:translate-x-0.5">مطالعه</span>
                <svg xmlns="http://www.w3.org/2000/svg" class="relative z-10 h-3.5 w-3.5 transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 5h10v10M5 19 19 5"/>
                </svg>
                <div class="absolute inset-0 rounded-2xl bg-gradient-to-r from-white/0 to-white/0 opacity-0 transition-opacity duration-300 group-hover/btn:from-white/20 group-hover/btn:to-white/10 group-hover/btn:opacity-100"></div>
            </a>
        </div>
    </div>
</article>
