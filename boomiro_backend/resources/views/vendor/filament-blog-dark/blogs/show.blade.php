<x-blog-layout>
    <section class="relative overflow-hidden rounded-[44px] border border-white/10 bg-slate-900/50 shadow-[0_30px_80px_rgba(2,6,23,0.65)]">
        <div class="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-16 text-white sm:px-6 lg:flex-row lg:items-center lg:gap-16 lg:px-8">
            <div class="space-y-6 lg:w-1/2" data-motion="hero">
                <nav class="flex flex-wrap items-center gap-3 text-xs font-semibold text-white/60">
                    <a href="{{ route('filamentblog.post.index') }}" class="hover:text-[#9ef0ea]">خانه</a>
                    <span>/</span>
                    <a href="{{ route('filamentblog.post.all') }}" class="hover:text-[#9ef0ea]">بلاگ</a>
                    <span>/</span>
                    <span class="text-white">{{ $post->title }}</span>
                </nav>
                <div class="flex flex-wrap gap-2">
                    @foreach ($post->categories as $category)
                        <a href="{{ route('filamentblog.category.post', ['category' => $category->slug]) }}"
                           class="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white shadow-sm">
                            {{ $category->name }}
                        </a>
                    @endforeach
                </div>
                <h1 class="text-3xl font-black leading-tight text-white sm:text-4xl lg:text-5xl">
                    {{ $post->title }}
                </h1>
                @if($post->sub_title)
                    <p class="text-base leading-8 text-white/70">
                        {{ $post->sub_title }}
                    </p>
                @endif
                <div class="flex flex-wrap items-center gap-5 rounded-[32px] border border-white/15 bg-white/10 p-4 shadow-sm">
                    <div class="flex items-center gap-3">
                        <img src="{{ $post->user->avatar }}" alt="{{ $post->user->name() }}" class="h-14 w-14 rounded-2xl object-cover ring-2 ring-white/40">
                        <div>
                            <p class="text-sm font-semibold text-white">{{ $post->user->name() }}</p>
                            <p class="text-xs text-white/60">{{ $post->formattedPublishedDate() }}</p>
                        </div>
                    </div>
                    <div class="ms-auto flex items-center gap-3 text-sm text-white/70">
                        <span class="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1">زمان مطالعه تقریبی ۵ دقیقه</span>
                        <button x-data="" x-on:click="document.getElementById('comments').scrollIntoView({ behavior: 'smooth'})" class="inline-flex items-center gap-1 text-[#9ef0ea]">
                            دیدن نظرات
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.5">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14m-6-6l6 6l-6 6" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
            <div class="relative w-full overflow-hidden rounded-[36px] bg-slate-800 lg:w-1/2" data-motion="hero">
                <img src="{{ $post->featurePhoto }}" alt="{{ $post->photo_alt_text }}" class="h-full max-h-[460px] w-full object-cover">
                <div class="absolute inset-0 bg-gradient-to-t from-slate-900/40 via-transparent to-transparent"></div>
            </div>
        </div>
    </section>

    <section class="mx-auto max-w-7xl px-4 py-16 text-white sm:px-6 lg:px-8">
        <div class="grid gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(260px,1fr)]">
            <div class="space-y-10">
                <article class="rounded-[36px] border border-white/10 bg-white/5 p-8 shadow-[0_40px_90px_rgba(2,6,23,0.45)] backdrop-blur-lg" style="background-color: #23aba4;" data-motion="fade-up">

                    <div class="prose prose-invert prose-lg max-w-none prose-p:leading-8 prose-ul:list-disc prose-li:marker:text-[#9ef0ea]">
                        {!! tiptap_converter()->asHTML($post->body, toc: true, maxDepth: 3) !!}
                    </div>

                    @if($post->tags->count())
                        <div class="mt-10 flex flex-wrap gap-3">
                            @foreach ($post->tags as $tag)
                                <a href="{{ route('filamentblog.tag.post', ['tag' => $tag->slug]) }}" class="inline-flex items-center gap-1 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white/80 transition hover:border-[#9ef0ea] hover:text-[#9ef0ea]">
                                    #{{ $tag->name }}
                                </a>
                            @endforeach
                        </div>
                    @endif
                </article>

                @if($post->comments->count())
                    <section id="comments-list" class="rounded-[32px] border border-white/10 bg-white/5 p-8 shadow-[0_30px_70px_rgba(2,6,23,0.45)] backdrop-blur-lg" data-motion="fade-up">
                        <div class="flex items-center justify-between pb-6">
                            <div>
                                <p class="text-xs font-semibold uppercase tracking-[0.3em] text-[#9ef0ea]">Community</p>
                                <h3 class="text-2xl font-black text-white">دیدگاه‌های کاربران</h3>
                            </div>
                            <span class="text-sm font-semibold text-white/60">{{ $post->comments->count() }} نظر</span>
                        </div>

                        <div class="space-y-6">
                            @foreach($post->comments as $comment)
                                <article class="rounded-3xl border border-white/15 bg-white/10 p-5 text-white">
                                    <div class="flex items-center gap-4">
                                        <img src="{{ asset($comment->user->avatar) }}" alt="{{ $comment->user->{config('filamentblog.user.columns.name')} }}" class="h-12 w-12 rounded-2xl object-cover ring-2 ring-white/30">
                                        <div>
                                            <p class="text-sm font-semibold text-white">
                                                {{ $comment->user->{config('filamentblog.user.columns.name')} }}
                                            </p>
                                            <p class="text-xs text-white/60">{{ $comment->created_at->diffForHumans() }}</p>
                                        </div>
                                    </div>
                                    <p class="mt-4 text-sm leading-7 text-white/80">
                                        {{ $comment->comment }}
                                    </p>
                                </article>
                            @endforeach
                        </div>
                    </section>
                @endif

                <x-blog-comment :post="$post" />
            </div>

            <aside class="space-y-6 text-white">
                <div class="sticky top-24 space-y-6">
                    <x-blog-category-box :categories="$post->categories" :title="'دسته‌بندی این مطلب'" :show-link="false" variant="compact" />

                    @if($shareButton?->html_code)
                        <div class="rounded-[28px] border border-white/10 bg-white/5 p-6 shadow-[0_25px_60px_rgba(2,6,23,0.45)] backdrop-blur-lg">
                            <p class="mb-4 text-sm font-semibold text-white/80">این مطلب را به اشتراک بگذارید</p>
                            {!! $shareButton->html_code !!}
                        </div>
                    @endif
                </div>
            </aside>
        </div>
    </section>

    <section class="bg-slate-900 text-white">
        <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div class="flex items-center justify-between pb-8">
                <div>
                    <p class="text-xs font-semibold uppercase tracking-[0.3em] text-primary-200">Next Reads</p>
                    <h2 class="text-2xl font-black">مطالب مرتبط را بخوانید</h2>
                </div>
                <a href="{{ route('filamentblog.post.all') }}" class="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-2 text-sm font-semibold text-white transition hover:bg-white/10">
                    همه مطالب
                </a>
            </div>

            <div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                @forelse($post->relatedPosts() as $relatedPost)
                    <x-blog-card :post="$relatedPost" />
                @empty
                    <div class="rounded-[28px] border border-dashed border-white/30 bg-white/5 p-10 text-center text-white/70 md:col-span-3">
                        هنوز مطلب مرتبطی ثبت نشده است.
                    </div>
                @endforelse
            </div>
        </div>
    </section>

    {!! $shareButton?->script_code !!}
</x-blog-layout>