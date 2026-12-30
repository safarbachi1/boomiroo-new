<x-blog-layout>
    @php
    $initialCategories = $categories->take(3);
    $extraCategories = $categories->slice(3);
@endphp

    <div class="space-y-20 pt-8" x-data="{ 
        showExtras: false,
        init() {
            this.animateOnScroll();
        },
        animateOnScroll() {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('animate-in');
                    }
                });
            }, { threshold: 0.1 });
            
            document.querySelectorAll('[data-animate]').forEach(el => observer.observe(el));
        }
    }" x-init="init()">
        <!-- Hero Categories Section -->
        <section class="space-y-10" data-animate>
            <div class="flex flex-wrap items-center justify-between gap-4 text-slate-900 opacity-0 translate-y-8 transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)]" 
                 style="animation: fadeInUp 1s ease-out 0.2s forwards;">
                <div class="space-y-2">
                    <p class="text-xs uppercase tracking-[0.6em] text-slate-600 font-semibold">Destinations</p>
                    <h2 class="text-3xl font-black text-slate-900 bg-gradient-to-r from-slate-900 via-[#159d9b] to-slate-900 bg-clip-text">
                        دسته‌بندی‌های محبوب
                    </h2>
                    <div class="h-1 w-16 bg-gradient-to-r from-[#159d9b] to-[#38bdf8] rounded-full"></div>
                </div>

                @if($extraCategories->count())
                    <button @click="showExtras = !showExtras"
                            class="group inline-flex items-center gap-2 rounded-3xl border border-slate-200 bg-white/90 backdrop-blur-xl px-5 py-3 text-sm font-semibold text-slate-900 shadow-lg shadow-slate-200/50 transition-all duration-500 hover:border-[#159d9b] hover:text-[#159d9b] hover:shadow-xl hover:shadow-[#159d9b]/20 hover:scale-105 hover:-translate-y-1">
                        <span x-text="showExtras ? 'بستن دسته‌های بیشتر' : 'مشاهده دسته‌های دیگر'" class="transition-all duration-300"></span>
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 transition-transform duration-500" :class="showExtras ? 'rotate-180' : ''" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                            <path stroke-linecap="round" stroke-linejoin="round" d="m6 9 6 6 6-6"/>
                        </svg>
                        <div class="absolute inset-0 rounded-3xl bg-gradient-to-r from-[#159d9b]/0 to-[#38bdf8]/0 opacity-0 transition-opacity duration-300 group-hover:from-[#159d9b]/10 group-hover:to-[#38bdf8]/10 group-hover:opacity-100"></div>
                    </button>
                @endif
            </div>

            <div class="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] opacity-0 translate-y-12 transition-all duration-1200 ease-[cubic-bezier(0.16,1,0.3,1)]" 
                 style="animation: fadeInUp 1.2s ease-out 0.4s forwards;" data-animate>
                @if($initialCategories->count())
                    @php $primaryCategory = $initialCategories->first(); @endphp
                    <a href="{{ route('filamentblog.category.post', ['category' => $primaryCategory->slug]) }}"
                       class="group relative min-h-[380px] overflow-hidden rounded-[48px] border border-slate-200/60 bg-white shadow-[0_35px_100px_rgba(0,0,0,0.08)] transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] hover:shadow-[0_50px_120px_rgba(21,157,155,0.25)] hover:-translate-y-3 hover:scale-[1.02]"
                       data-motion-hover="lift">
                        <div class="absolute inset-0 bg-cover bg-center transition-transform duration-1200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-115"
                             style="background-image: url('{{ $primaryCategory->cover_image ? asset('storage/' . $primaryCategory->cover_image) : asset('images/default.jpg') }}')"></div>
                        <div class="absolute inset-0 bg-gradient-to-br from-white/95 via-white/50 to-white/20 transition-all duration-700 group-hover:from-white/85 group-hover:via-white/40 group-hover:to-white/10"></div>
                        <div class="absolute inset-0 bg-gradient-to-tr from-[#159d9b]/0 via-transparent to-[#38bdf8]/0 opacity-0 transition-all duration-700 group-hover:from-[#159d9b]/25 group-hover:to-[#38bdf8]/25 group-hover:opacity-100"></div>
                        
                        <!-- Floating particles effect -->
                        <div class="absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100">
                            <div class="absolute top-1/4 left-1/4 h-2 w-2 rounded-full bg-[#159d9b]/30 animate-pulse"></div>
                            <div class="absolute top-3/4 right-1/3 h-1.5 w-1.5 rounded-full bg-[#38bdf8]/40 animate-pulse" style="animation-delay: 0.5s;"></div>
                            <div class="absolute bottom-1/3 left-1/2 h-1 w-1 rounded-full bg-white/60 animate-pulse" style="animation-delay: 1s;"></div>
                        </div>
                        
                        <div class="relative flex h-full flex-col justify-between p-10 text-slate-900">
                            <div class="space-y-4 transition-transform duration-700 group-hover:translate-x-3">
                                <div class="inline-flex items-center gap-2 rounded-full bg-white/95 backdrop-blur-sm px-4 py-2 text-xs font-bold text-slate-700 shadow-xl transition-all duration-500 group-hover:bg-[#159d9b] group-hover:text-white group-hover:scale-110 group-hover:shadow-2xl">
                                    <span class="relative flex h-2.5 w-2.5">
                                        <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-75"></span>
                                        <span class="relative inline-flex h-2.5 w-2.5 rounded-full bg-current"></span>
                                    </span>
                                    {{ $primaryCategory->posts_count ?? '—' }} مطلب منتشر شده
                                </div>
                                <h3 class="text-4xl font-black leading-tight transition-all duration-500 group-hover:text-[#159d9b] group-hover:scale-105">{{ $primaryCategory->name }}</h3>
                                <p class="max-w-xl text-base leading-relaxed text-slate-700 transition-colors duration-500 group-hover:text-slate-900">کاوش تجربه‌های محلی، برنامه‌ریزی سفر و داستان‌های الهام‌بخش بومیرو در این دسته‌بندی.</p>
                            </div>
                            <div class="flex items-center gap-3 transition-all duration-700 group-hover:translate-x-3 group-hover:scale-105">
                                <span class="inline-flex items-center gap-3 text-base font-bold text-[#159d9b] transition-all duration-500 group-hover:text-[#13b3b1]">
                                    مشاهده مقالات
                                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 transition-transform duration-500 group-hover:translate-x-2 group-hover:-translate-y-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <path stroke-linecap="round" stroke-linejoin="round" d="M9 5h10v10M5 19 19 5"/>
                                    </svg>
                                </span>
                            </div>
                        </div>
                    </a>
                @endif

                <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
                    @foreach($initialCategories->skip(1) as $index => $category)
                        <a href="{{ route('filamentblog.category.post', ['category' => $category->slug]) }}"
                           class="group relative min-h-[180px] overflow-hidden rounded-[36px] border border-slate-200/60 bg-white p-7 text-slate-900 shadow-[0_25px_60px_rgba(0,0,0,0.08)] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] hover:shadow-[0_35px_80px_rgba(21,157,155,0.2)] hover:-translate-y-2 hover:scale-105"
                           style="animation: fadeInUp 1s ease-out {{ 0.6 + ($index * 0.2) }}s forwards; opacity: 0; transform: translateY(30px);"
                           data-motion="fade-up"
                           data-motion-hover="lift">
                            <div class="absolute inset-0 bg-cover bg-center opacity-25 transition-all duration-1000 group-hover:scale-115 group-hover:opacity-35"
                                 style="background-image: url('{{ $category->cover_image ? asset('storage/' . $category->cover_image) : asset('images/default.jpg') }}')"></div>
                            <div class="absolute inset-0 bg-gradient-to-br from-[#159d9b]/0 to-[#38bdf8]/0 opacity-0 transition-all duration-700 group-hover:from-[#159d9b]/15 group-hover:to-[#38bdf8]/15 group-hover:opacity-100"></div>
                            
                            <!-- Subtle glow effect -->
                            <div class="absolute inset-0 rounded-[36px] bg-gradient-to-br from-white/50 via-transparent to-[#159d9b]/5 opacity-0 transition-opacity duration-500 group-hover:opacity-100"></div>
                            
                            <div class="relative flex h-full flex-col justify-between">
                                <div class="space-y-3 transition-transform duration-500 group-hover:translate-x-2">
                                    <p class="text-xs uppercase tracking-[0.5em] text-slate-600 font-semibold transition-colors duration-500 group-hover:text-[#159d9b]">Category</p>
                                    <h3 class="text-xl font-bold transition-all duration-500 group-hover:text-[#159d9b] group-hover:scale-105">{{ $category->name }}</h3>
                                </div>
                                <div class="flex items-center justify-between text-sm text-slate-600 transition-all duration-500 group-hover:text-[#159d9b]">
                                    <span class="font-semibold">{{ $category->posts_count ?? '—' }} مطلب</span>
                                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 transition-transform duration-500 group-hover:translate-x-2 group-hover:scale-110" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                                        <path stroke-linecap="round" stroke-linejoin="round" d="m9 5 7 7-7 7"/>
                                    </svg>
                                </div>
                            </div>
                        </a>
                    @endforeach
                </div>
            </div>

            @if($extraCategories->count())
                <div x-show="showExtras" 
                     x-transition:enter="transition ease-out duration-500"
                     x-transition:enter-start="opacity-0 scale-95 -translate-y-4"
                     x-transition:enter-end="opacity-100 scale-100 translate-y-0"
                     x-transition:leave="transition ease-in duration-300"
                     x-transition:leave-start="opacity-100 scale-100 translate-y-0"
                     x-transition:leave-end="opacity-0 scale-95 -translate-y-4"
                     class="grid gap-5 md:grid-cols-2 xl:grid-cols-4" x-cloak>
                    @foreach($extraCategories as $index => $category)
                        <a href="{{ route('filamentblog.category.post', ['category' => $category->slug]) }}"
                           class="group relative overflow-hidden rounded-[32px] border border-slate-200/60 bg-white p-5 text-slate-900 shadow-[0_25px_50px_rgba(0,0,0,0.08)] transition-all duration-700 hover:shadow-[0_35px_70px_rgba(21,157,155,0.2)] hover:-translate-y-2 hover:scale-105"
                           style="animation-delay: {{ $index * 0.1 }}s;"
                           data-motion="fade-up">
                            <div class="absolute inset-0 bg-cover bg-center opacity-30 transition-all duration-1000 group-hover:scale-110 group-hover:opacity-40"
                                 style="background-image: url('{{ $category->cover_image ? asset('storage/' . $category->cover_image) : asset('images/default.jpg') }}')"></div>
                            <div class="absolute inset-0 bg-gradient-to-br from-[#159d9b]/0 to-[#38bdf8]/0 opacity-0 transition-all duration-500 group-hover:from-[#159d9b]/10 group-hover:to-[#38bdf8]/10 group-hover:opacity-100"></div>
                            <div class="relative space-y-3">
                                <h4 class="text-lg font-bold transition-all duration-500 group-hover:text-[#159d9b] group-hover:scale-105">{{ $category->name }}</h4>
                                <p class="text-xs text-slate-600 font-semibold transition-colors duration-300 group-hover:text-[#159d9b]">{{ $category->posts_count ?? '—' }} یادداشت منتشر شده</p>
                                <span class="inline-flex items-center gap-2 text-sm text-[#159d9b] font-semibold transition-all duration-300 group-hover:translate-x-1">
                                    مشاهده مقالات
                                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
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
            <section class="space-y-12" data-animate>
                <div class="flex flex-wrap items-center justify-between gap-4 text-slate-900 opacity-0 translate-y-8 transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)]" 
                     style="animation: fadeInUp 1s ease-out 1s forwards;">
                    <div class="space-y-2">
                        <p class="text-xs uppercase tracking-[0.6em] text-slate-600 font-semibold">Latest</p>
                        <h2 class="text-3xl font-black text-slate-900 bg-gradient-to-r from-slate-900 via-[#159d9b] to-slate-900 bg-clip-text">
                            جدیدترین مطالب بومیرو
                        </h2>
                        <div class="h-1 w-16 bg-gradient-to-r from-[#159d9b] to-[#38bdf8] rounded-full"></div>
                    </div>
                    <a href="{{ route('filamentblog.post.all') }}"
                       class="group inline-flex items-center gap-2 rounded-3xl border border-slate-200 bg-white/90 backdrop-blur-xl px-6 py-3 text-sm font-semibold text-slate-900 shadow-lg shadow-slate-200/50 transition-all duration-500 hover:border-[#159d9b] hover:text-[#159d9b] hover:shadow-xl hover:shadow-[#159d9b]/20 hover:scale-105 hover:-translate-y-1">
                        <span class="transition-transform duration-300 group-hover:translate-x-1">مشاهده همه مقالات</span>
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6m0 0H9m9 0v9"/>
                        </svg>
                        <div class="absolute inset-0 rounded-3xl bg-gradient-to-r from-[#159d9b]/0 to-[#38bdf8]/0 opacity-0 transition-opacity duration-300 group-hover:from-[#159d9b]/10 group-hover:to-[#38bdf8]/10 group-hover:opacity-100"></div>
                    </a>
                </div>

                <div class="opacity-0 translate-y-12 transition-all duration-1200 ease-[cubic-bezier(0.16,1,0.3,1)]" 
                     style="animation: fadeInUp 1.2s ease-out 1.2s forwards;">
                    @foreach ($posts->take(1) as $post)
                        <x-blog-feature-card :post="$post" />
                    @endforeach
                </div>

                <div class="grid gap-8 lg:grid-cols-3">
                    @foreach ($posts->skip(1) as $index => $post)
                        <div class="opacity-0 translate-y-12 transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)]" 
                             style="animation: fadeInUp 1s ease-out {{ 1.4 + ($index * 0.2) }}s forwards;">
                            <x-blog-card :post="$post" />
                        </div>
                    @endforeach
                </div>
            </section>
        @else
            <div class="rounded-[36px] border border-slate-200 bg-white/90 backdrop-blur-xl p-12 text-center text-slate-600 shadow-lg">
                <div class="mx-auto max-w-md space-y-4">
                    <div class="mx-auto h-16 w-16 rounded-full bg-gradient-to-br from-[#159d9b]/20 to-[#38bdf8]/20 flex items-center justify-center">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-[#159d9b]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 1 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25"/>
                        </svg>
                    </div>
                    <h3 class="text-xl font-bold text-slate-900">هنوز محتوایی منتشر نشده</h3>
                    <p class="text-sm text-slate-600">به زودی مطالب جذاب و الهام‌بخش بومیرو را در این بخش خواهید دید.</p>
                </div>
            </div>
        @endif
    </div>
</x-blog-layout>
