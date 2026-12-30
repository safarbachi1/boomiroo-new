@props(['post'])

<article class="group flex h-full flex-col overflow-hidden rounded-[32px] border border-white/10 bg-white/5 p-3 text-white shadow-[0_20px_60px_rgba(2,6,23,0.65)] backdrop-blur-3xl"
         data-motion="fade-up"
         data-motion-hover="lift">
    <div class="relative h-64 overflow-hidden rounded-[28px]">
        <div class="absolute inset-0 bg-gradient-to-b from-transparent via-slate-900/20 to-slate-900/80"></div>
        <img src="{{ asset($post->featurePhoto) }}" alt="{{ $post->photo_alt_text }}"
             class="h-full w-full object-cover transition duration-700 group-hover:scale-110">

        <div class="absolute top-4 right-4 flex flex-wrap gap-2">
            @foreach ($post->categories as $category)
                <a href="{{ route('filamentblog.category.post', ['category' => $category->slug]) }}"
                   class="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-900 shadow">
                    {{ $category->name }}
                </a>
            @endforeach
        </div>

        <div class="absolute bottom-4 left-4 flex flex-wrap gap-2 text-xs text-white/80">
            <span class="inline-flex items-center gap-1 rounded-full bg-slate-900/70 px-3 py-1">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6l3 3"/>
                </svg>
                {{ $post->formattedPublishedDate() }}
            </span>
            @if($post->reading_time ?? false)
                <span class="rounded-full bg-slate-900/70 px-3 py-1">زمان مطالعه {{ $post->reading_time }} دقیقه</span>
            @endif
        </div>
    </div>

    <div class="flex flex-1 flex-col justify-between p-5">
        <div class="space-y-3">
            <a href="{{ route('filamentblog.post.show', ['post' => $post->slug]) }}"
               class="block text-2xl font-bold leading-snug text-white transition hover:text-[#9ef0ea]"
               title="{{ $post->title }}">
                {{ $post->title }}
            </a>
            <p class="line-clamp-3 text-sm text-white/70">
                {{ Str::limit($post->sub_title, 130) }}
            </p>
        </div>

        <div class="mt-6 flex items-center justify-between gap-4">
            <div class="flex items-center gap-3">
                <span class="relative inline-flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl border border-white/20 bg-white/10">
                    <img src="{{ $post->user->avatar }}" alt="{{ $post->user->name() }}" class="h-full w-full object-cover">
                </span>
                <div class="text-sm">
                    <p class="font-semibold text-white">{{ $post->user->name() }}</p>
                    <p class="text-white/50">نویسنده</p>
                </div>
            </div>

            <a href="{{ route('filamentblog.post.show', ['post' => $post->slug]) }}"
               class="inline-flex items-center gap-2 rounded-2xl bg-white/15 px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#159d9b]">
                مطالعه
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 5h10v10M5 19 19 5"/>
                </svg>
            </a>
        </div>
    </div>
</article>
