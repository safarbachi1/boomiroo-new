@props(['post'])

<section class="grid gap-8 overflow-hidden rounded-[42px] border border-white/10 bg-gradient-to-br from-white/10 via-white/5 to-transparent p-4 text-white shadow-[0_25px_80px_rgba(2,6,23,0.55)] backdrop-blur-3xl sm:grid-cols-[1.1fr_0.9fr]"
         data-motion="hero">
    <div class="relative min-h-[320px] overflow-hidden rounded-[36px]">
        <div class="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#020617]/20 via-transparent to-[#14b8a6]/20"></div>
        <img src="{{ asset($post->featurePhoto) }}" alt="{{ $post->photo_alt_text }}"
             class="h-full w-full object-cover transition duration-[1200ms] ease-[cubic-bezier(.16,1,.3,1)] hover:scale-105">
        <div class="absolute bottom-6 right-6 flex flex-wrap gap-2">
            @foreach ($post->categories as $category)
                <a href="{{ route('filamentblog.category.post', ['category' => $category->slug]) }}"
                   class="rounded-2xl bg-white/90 px-4 py-1.5 text-xs font-semibold text-slate-900 shadow">
                    {{ $category->name }}
                </a>
            @endforeach
        </div>
    </div>

    <div class="flex flex-col justify-between rounded-[36px] border border-white/10 bg-white/5 p-8 shadow-inner shadow-white/5">
        <div class="space-y-6">
            <a href="{{ route('filamentblog.post.show', ['post' => $post->slug]) }}"
               class="text-3xl font-black leading-tight text-white transition hover:text-[#9ef0ea] sm:text-4xl">
                {{ $post->title }}
            </a>
            <p class="text-sm leading-8 text-white/80">
                {!! Str::limit($post->sub_title, 220) !!}
            </p>
        </div>

        <div class="mt-8 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div class="flex items-center gap-4">
                <span class="inline-flex h-16 w-16 items-center justify-center overflow-hidden rounded-3xl border border-white/20 bg-white/10">
                    <img src="{{ $post->user->avatar }}" alt="{{ $post->user->name() }}" class="h-full w-full object-cover">
                </span>
                <div>
                    <p class="text-base font-semibold text-white">{{ $post->user->name() }}</p>
                    <p class="text-sm text-white/60">{{ $post->formattedPublishedDate() }}</p>
                </div>
            </div>

            <div class="flex flex-wrap items-center gap-3 text-xs text-white/60">
                @if($post->reading_time ?? false)
                    <span class="rounded-2xl border border-white/20 px-3 py-1">زمان مطالعه {{ $post->reading_time }} دقیقه</span>
                @endif
            </div>

            <a href="{{ route('filamentblog.post.show', ['post' => $post->slug]) }}"
               class="inline-flex items-center gap-2 rounded-3xl bg-[#159d9b] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#159d9b]/40 transition hover:bg-[#13b3b1]"
               data-motion-hover="lift">
                مطالعه کامل مقاله
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 5h10v10M5 19 19 5"/>
                </svg>
            </a>
        </div>
    </div>
</section>
