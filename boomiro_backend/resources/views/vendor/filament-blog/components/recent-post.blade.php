@foreach ($posts as $index => $post)
    <a href="{{ route('filamentblog.post.show', ['post' => $post->slug]) }}"
       class="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 transition hover:border-[#159d9b] hover:bg-slate-50"
       data-motion="fade-up"
       data-motion-delay="{{ $loop->index * 0.05 }}">
        <div class="flex items-center gap-4">
            <span class="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-100 text-base font-bold text-slate-700">
                {{ str_pad($index + 1, 2, '0', STR_PAD_LEFT) }}
            </span>
            <div>
                <p class="line-clamp-1 text-base font-semibold text-slate-900 group-hover:text-[#159d9b]">
            {{ $post->title }}
                </p>
                <span class="text-xs text-slate-600">{{ $post->formattedPublishedDate() }}</span>
            </div>
        </div>
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-slate-400 transition group-hover:translate-x-1 group-hover:text-[#159d9b]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="m9 5 7 7-7 7"/>
        </svg>
    </a>
@endforeach
