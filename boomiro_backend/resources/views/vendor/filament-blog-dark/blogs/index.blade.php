<x-blog-layout>
    @php
        $initialCategories = $categories->take(3);
        $extraCategories = $categories->slice(3);
    @endphp

    <div class="space-y-16">
        <section x-data="{ showExtras: false }" class="space-y-8">
            <div class="flex flex-wrap items-center justify-between gap-4 text-white">
                <div>
                    <p class="text-xs uppercase tracking-[0.5em] text-white/60">Destinations</p>
                    <h2 class="text-2xl font-bold">دسته‌بندی‌های محبوب</h2>
                </div>

                @if($extraCategories->count())
                    <button @click="showExtras = !showExtras"
                            class="inline-flex items-center gap-2 rounded-3xl border border-white/15 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:border-[#9ef0ea] hover:text-[#9ef0ea]">
                        <span x-text="showExtras ? 'بستن دسته‌های بیشتر' : 'مشاهده دسته‌های دیگر'"></span>
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 transition" :class="showExtras ? 'rotate-180' : ''" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                            <path stroke-linecap="round" stroke-linejoin="round" d="m6 9 6 6 6-6"/>
                        </svg>
                    </button>
                @endif
            </div>

            <div class="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]" data-motion="hero">
                @if($initialCategories->count())
                    @php $primaryCategory = $initialCategories->first(); @endphp
                    <a href="{{ route('filamentblog.category.post', ['category' => $primaryCategory->slug]) }}"
                       class="relative min-h-[320px] overflow-hidden rounded-[44px] border border-white/15 bg-slate-900/30 shadow-[0_30px_80px_rgba(2,6,23,0.65)]"
                       data-motion-hover="lift">
                        <div class="absolute inset-0 bg-cover bg-center"
                             style="background-image: url('{{ $primaryCategory->cover_image ? asset('storage/' . $primaryCategory->cover_image) : asset('images/default.jpg') }}')"></div>
                        <div class="absolute inset-0 bg-gradient-to-br from-[#020617]/80 via-[#020617]/20 to-transparent"></div>
                        <div class="relative flex h-full flex-col justify-between p-8 text-white">
                            <div class="space-y-2">
                                <p class="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/80">
                                    {{ $primaryCategory->posts_count ?? '—' }} مطلب
                                </p>
                                <h3 class="text-3xl font-bold">{{ $primaryCategory->name }}</h3>
                                <p class="max-w-xl text-sm text-white/70">کاوش تجربه‌های محلی، برنامه‌ریزی سفر و داستان‌های الهام‌بخش بومیرو در این دسته‌بندی.</p>
                            </div>
                            <span class="inline-flex items-center gap-2 text-sm font-semibold text-[#9ef0ea]">
                                مشاهده مقالات
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 5h10v10M5 19 19 5"/>
                                </svg>
                            </span>
                        </div>
                    </a>
                @endif

                <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
                    @foreach($initialCategories->skip(1) as $category)
                        <a href="{{ route('filamentblog.category.post', ['category' => $category->slug]) }}"
                           class="relative min-h-[150px] overflow-hidden rounded-[32px] border border-white/10 bg-white/5 p-6 text-white shadow-[0_20px_50px_rgba(2,6,23,0.5)]"
                           data-motion="fade-up"
                           data-motion-hover="lift">
                            <div class="absolute inset-0 bg-cover bg-center opacity-20"
                                 style="background-image: url('{{ $category->cover_image ? asset('storage/' . $category->cover_image) : asset('images/default.jpg') }}')"></div>
                            <div class="relative flex h-full flex-col justify-between">
                                <div>
                                    <p class="text-xs uppercase tracking-[0.4em] text-white/60">Category</p>
                                    <h3 class="text-xl font-semibold">{{ $category->name }}</h3>
                                </div>
                                <div class="flex items-center justify-between text-xs text-white/60">
                                    <span>{{ $category->posts_count ?? '—' }} مطلب</span>
                                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                                        <path stroke-linecap="round" stroke-linejoin="round" d="m9 5 7 7-7 7"/>
                                    </svg>
                                </div>
                            </div>
                        </a>
                    @endforeach
                </div>
            </div>

            @if($extraCategories->count())
                <div x-show="showExtras" x-transition class="grid gap-4 md:grid-cols-2 xl:grid-cols-4" x-cloak>
                    @foreach($extraCategories as $category)
                        <a href="{{ route('filamentblog.category.post', ['category' => $category->slug]) }}"
                           class="relative overflow-hidden rounded-[28px] border border-white/10 bg-white/5 p-4 text-white shadow-[0_20px_40px_rgba(2,6,23,0.45)]"
                           data-motion="fade-up">
                            <div class="absolute inset-0 bg-cover bg-center opacity-30"
                                 style="background-image: url('{{ $category->cover_image ? asset('storage/' . $category->cover_image) : asset('images/default.jpg') }}')"></div>
                            <div class="relative space-y-2">
                                <h4 class="text-lg font-semibold">{{ $category->name }}</h4>
                                <p class="text-xs text-white/70">{{ $category->posts_count ?? '—' }} یادداشت منتشر شده</p>
                                <span class="inline-flex items-center gap-1 text-xs text-[#9ef0ea]">
                                    مشاهده مقالات
                                    <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                                        <path stroke-linecap="round" stroke-linejoin="round" d="m9 5 7 7-7 7"/>
                                    </svg>
                                </span>
                            </div>
                        </a>
                    @endforeach
                </div>
            @endif
        </section>

        @if($posts->count())
            <section class="space-y-10">
                <div class="flex flex-wrap items-center justify-between gap-4 text-white">
                    <div>
                        <p class="text-xs uppercase tracking-[0.5em] text-white/60">Latest</p>
                        <h2 class="text-2xl font-bold">جدیدترین مطالب بومیرو</h2>
                    </div>
                    <a href="{{ route('filamentblog.post.all') }}"
                       class="inline-flex items-center gap-2 rounded-3xl border border-white/15 bg-white/10 px-5 py-2 text-sm font-semibold text-white transition hover:border-[#9ef0ea] hover:text-[#9ef0ea]">
                        مشاهده همه مقالات
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6m0 0H9m9 0v9"/>
                        </svg>
                    </a>
                </div>

                @foreach ($posts->take(1) as $post)
                    <x-blog-feature-card :post="$post" />
                @endforeach

                <div class="grid gap-6 lg:grid-cols-3">
                    @foreach ($posts->skip(1) as $post)
                        <x-blog-card :post="$post" />
                    @endforeach
                </div>
            </section>
        @else
            <div class="rounded-[32px] border border-white/10 bg-white/5 p-10 text-center text-white/70">
                هنوز محتوایی در این بخش منتشر نشده است.
            </div>
        @endif
    </div>
</x-blog-layout>