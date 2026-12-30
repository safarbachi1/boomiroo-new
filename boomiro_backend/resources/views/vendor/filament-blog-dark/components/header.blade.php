@props(['title' => 'بلاگ بومیرو', 'logo' => null])

<header x-data="{ isScrolled: false, openMenu: false }"
        @scroll.window="isScrolled = window.scrollY > 40"
        class="sticky top-0 z-50"
        :class="isScrolled ? 'bg-[#040b18]/85 backdrop-blur-lg shadow-[0_20px_50px_rgba(2,6,23,0.6)]' : 'bg-transparent'">
    <div class="border-b border-white/5">
        <div class="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8" data-motion="hero">
            <div class="flex flex-1 items-center gap-8">
                <a href="https://boomiro.com/" class="flex items-center gap-3">
                    <span class="relative inline-flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border border-white/20 bg-white/5 shadow-lg shadow-[#159d9b]/20">
                        @if($logo)
                            <img src="{{ $logo }}" alt="{{ $title }}" class="h-10 w-10 object-contain">
                        @else
                            <span class="text-2xl font-black tracking-tight text-white">ب</span>
                        @endif
                    </span>
                    <div>
                        <p class="text-xs uppercase tracking-[0.4em] text-white/60">Boomiro</p>
                        <p class="text-xl font-semibold text-white">{{ $title ?: 'بومیرو' }}</p>
                    </div>
                </a>

                <nav class="hidden items-center gap-2 rounded-3xl border border-white/10 bg-white/5 px-2 py-1 text-sm text-white/80 lg:flex">
                    <a href="https://boomiro.com/accommodations"
                       class="rounded-2xl px-4 py-2 font-semibold transition hover:bg-white/10 hover:text-white">
                        اقامتگاه
                    </a>
                    <a href="https://boomiro.com/tours"
                       class="rounded-2xl px-4 py-2 font-semibold transition hover:bg-white/10 hover:text-white">
                        تور
                    </a>
                    <a href="{{ route('filamentblog.post.index') }}"
                       class="rounded-2xl px-4 py-2 font-semibold transition hover:bg-white/10 hover:text-white">
                        وبلاگ
                    </a>
                    <div class="relative" x-data="{ open: false }">
                        <button @click="open = !open"
                                class="flex items-center gap-2 rounded-2xl px-4 py-2 font-semibold transition hover:bg-white/10 hover:text-white">
                            <span>موضوعات</span>
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 transition" :class="open ? 'rotate-180' : ''" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                                <path stroke-linecap="round" stroke-linejoin="round" d="m6 9 6 6 6-6"/>
                            </svg>
                        </button>
                        <div x-show="open"
                             x-transition
                             @click.outside="open = false"
                             class="absolute left-0 top-14 w-72 rounded-3xl border border-white/10 bg-white/5/80 backdrop-blur-2xl p-3 text-slate-900 shadow-2xl">
                            <x-blog-header-category />
                        </div>
                    </div>
                </nav>
            </div>

            <div class="flex flex-1 items-center justify-end gap-3">
                <form action="{{ route('filamentblog.post.search') }}" method="GET"
                      class="hidden w-full max-w-xs rounded-3xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/80 shadow-inner shadow-white/5 focus-within:border-[#9ef0ea] lg:flex">
                    <input type="text"
                           name="query"
                           value="{{ request()->get('query') }}"
                           placeholder="جستجو در داستان‌ها، مقصدها..."
                           class="w-full bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-white/60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path stroke-linecap="round" stroke-linejoin="round" d="m21 21-6-6m2-5a7 7 0 1 0-14 0 7 7 0 0 0 14 0z"/>
                    </svg>
                </form>

                <a href="https://boomiro.com" target="_blank" rel="noopener"
                   class="hidden items-center gap-2 rounded-2xl bg-[#159d9b] px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-[#159d9b]/40 transition hover:bg-[#13b3b1] lg:inline-flex"
                   data-motion-hover="lift">
                    شروع سفر
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M9 5h10v10M5 19 19 5"/>
                    </svg>
                </a>

                <button class="inline-flex items-center justify-center rounded-2xl border border-white/20 p-3 text-white lg:hidden"
                        @click="openMenu = !openMenu">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16"/>
                    </svg>
                </button>
            </div>
        </div>

        <div x-cloak x-show="openMenu" x-transition
             class="lg:hidden">
            <div class="mx-auto max-w-7xl space-y-4 px-4 pb-6 sm:px-6">
                <form action="{{ route('filamentblog.post.search') }}" method="GET"
                      class="flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white/80">
                    <input type="text"
                           name="query"
                           value="{{ request()->get('query') }}"
                           placeholder="جستجوی سریع..."
                           class="w-full bg-transparent text-white placeholder:text-white/50 focus:outline-none">
                </form>
                <div class="grid gap-3 text-sm text-white/80">
                    <a href="https://boomiro.com/accommodations" class="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">اقامتگاه</a>
                    <a href="https://boomiro.com/tours" class="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">تور</a>
                    <a href="{{ route('filamentblog.post.index') }}" class="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">وبلاگ</a>
                    <div class="rounded-3xl border border-white/15 bg-white/95 p-4 text-slate-900 shadow-2xl">
                        <x-blog-header-category />
                    </div>
                </div>
            </div>
        </div>
    </div>
</header>