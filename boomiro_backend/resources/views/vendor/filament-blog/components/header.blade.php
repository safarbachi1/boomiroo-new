@props(['title' => 'بلاگ بومیرو', 'logo' => null])

<header x-data="{ 
            isScrolled: false, 
            openMenu: false,
            init() {
                this.checkScroll();
                window.addEventListener('scroll', () => this.checkScroll());
            },
            checkScroll() {
                this.isScrolled = window.scrollY > 20;
            }
        }"
        class="fixed top-0 left-0 right-0 z-50 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
        :class="isScrolled ? 
            'bg-white/95 backdrop-blur-2xl shadow-[0_25px_80px_rgba(0,0,0,0.15)] border-b border-slate-200/60' : 
            'bg-transparent border-b border-transparent'"
        style="transform: translateZ(0);"
        x-init="init()">
    <div class="transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]" 
         :class="isScrolled ? 'border-slate-200/80' : 'border-transparent'">
        <div class="mx-auto flex max-w-7xl items-center justify-between px-4 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] sm:px-6 lg:px-8" 
             :class="isScrolled ? 'py-3' : 'py-6'" 
             data-motion="hero">
            <div class="flex flex-1 items-center gap-8">
                <a href="https://boomiro.com/" 
                   class="group flex items-center gap-3 transition-transform duration-500 hover:scale-105"
                   data-motion-hover="lift">
                    <span class="relative inline-flex items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg shadow-[#159d9b]/20 transition-all duration-700 group-hover:shadow-xl group-hover:shadow-[#159d9b]/30 group-hover:scale-110"
                          :class="isScrolled ? 'h-12 w-12' : 'h-14 w-14'">
                        @if($logo)
                            <img src="{{ $logo }}" alt="{{ $title }}" 
                                 class="object-contain transition-all duration-700"
                                 :class="isScrolled ? 'h-8 w-8' : 'h-10 w-10'">
                        @else
                            <span class="font-black tracking-tight text-slate-900 transition-all duration-700"
                                  :class="isScrolled ? 'text-xl' : 'text-2xl'">ب</span>
                        @endif
                        <div class="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#159d9b]/0 to-[#38bdf8]/0 opacity-0 transition-opacity duration-500 group-hover:from-[#159d9b]/20 group-hover:to-[#38bdf8]/20 group-hover:opacity-100"></div>
                    </span>
                    <div class="transition-all duration-700">
                        <p class="text-xs uppercase tracking-[0.4em] text-slate-600 transition-colors duration-300 group-hover:text-[#159d9b]">Boomiro</p>
                        <p class="font-semibold text-[#159d9b] transition-all duration-700 group-hover:text-[#13b3b1]"
                           :class="isScrolled ? 'text-lg' : 'text-xl'">{{ $title ?: 'بومیرو' }}</p>
                    </div>
                </a>

                <nav class="hidden items-center gap-2 rounded-3xl border border-slate-200 bg-white/90 backdrop-blur-xl px-2 py-1 text-sm text-slate-700 shadow-lg shadow-slate-200/50 transition-all duration-700 lg:flex"
                     :class="isScrolled ? 'bg-white/95 shadow-xl' : 'bg-white/80'">
                    <a href="https://boomiro.com/accommodations"
                       class="group relative rounded-2xl px-4 py-2 font-semibold transition-all duration-300 hover:bg-slate-100 hover:text-slate-900 hover:scale-105">
                        <span class="relative z-10">اقامتگاه</span>
                        <div class="absolute inset-0 rounded-2xl bg-gradient-to-r from-[#159d9b]/0 to-[#38bdf8]/0 opacity-0 transition-opacity duration-300 group-hover:from-[#159d9b]/10 group-hover:to-[#38bdf8]/10 group-hover:opacity-100"></div>
                    </a>
                    <a href="https://boomiro.com/tours"
                       class="group relative rounded-2xl px-4 py-2 font-semibold transition-all duration-300 hover:bg-slate-100 hover:text-slate-900 hover:scale-105">
                        <span class="relative z-10">تور</span>
                        <div class="absolute inset-0 rounded-2xl bg-gradient-to-r from-[#159d9b]/0 to-[#38bdf8]/0 opacity-0 transition-opacity duration-300 group-hover:from-[#159d9b]/10 group-hover:to-[#38bdf8]/10 group-hover:opacity-100"></div>
                    </a>
                    <a href="{{ route('filamentblog.post.index') }}"
                       class="group relative rounded-2xl px-4 py-2 font-semibold transition-all duration-300 hover:bg-slate-100 hover:text-slate-900 hover:scale-105">
                        <span class="relative z-10">وبلاگ</span>
                        <div class="absolute inset-0 rounded-2xl bg-gradient-to-r from-[#159d9b]/0 to-[#38bdf8]/0 opacity-0 transition-opacity duration-300 group-hover:from-[#159d9b]/10 group-hover:to-[#38bdf8]/10 group-hover:opacity-100"></div>
                    </a>
                    <div class="relative" x-data="{ open: false }">
                        <button @click="open = !open"
                                class="group flex items-center gap-2 rounded-2xl px-4 py-2 font-semibold transition-all duration-300 hover:bg-slate-100 hover:text-slate-900 hover:scale-105">
                            <span class="relative z-10">موضوعات</span>
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 transition-transform duration-500" :class="open ? 'rotate-180' : ''" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                                <path stroke-linecap="round" stroke-linejoin="round" d="m6 9 6 6 6-6"/>
                            </svg>
                            <div class="absolute inset-0 rounded-2xl bg-gradient-to-r from-[#159d9b]/0 to-[#38bdf8]/0 opacity-0 transition-opacity duration-300 group-hover:from-[#159d9b]/10 group-hover:to-[#38bdf8]/10 group-hover:opacity-100"></div>
                        </button>
                        <div x-show="open"
                             x-transition:enter="transition ease-out duration-300"
                             x-transition:enter-start="opacity-0 scale-95 translate-y-2"
                             x-transition:enter-end="opacity-100 scale-100 translate-y-0"
                             x-transition:leave="transition ease-in duration-200"
                             x-transition:leave-start="opacity-100 scale-100 translate-y-0"
                             x-transition:leave-end="opacity-0 scale-95 translate-y-2"
                             @click.outside="open = false"
                             class="absolute left-0 top-14 w-72 rounded-3xl border border-slate-200 bg-white/95 backdrop-blur-2xl p-3 text-slate-900 shadow-2xl shadow-slate-900/20">
                            <x-blog-header-category />
                        </div>
                    </div>
                </nav>
            </div>

            <div class="flex flex-1 items-center justify-end gap-3">
                <div class="hidden items-center gap-3 lg:flex">
                    <form action="{{ route('filamentblog.post.search') }}" method="GET"
                          class="group relative hidden w-full max-w-xs rounded-3xl border border-slate-200 bg-slate-50/80 backdrop-blur-xl px-4 py-2 text-sm text-slate-700 shadow-inner shadow-slate-100 transition-all duration-500 focus-within:border-[#159d9b] focus-within:bg-white focus-within:shadow-lg focus-within:shadow-[#159d9b]/20 lg:flex"
                          :class="isScrolled ? 'bg-slate-50/90' : 'bg-slate-50/70'">
                        <input type="text"
                               name="query"
                               value="{{ request()->get('query') }}"
                               placeholder="جستجو در داستان‌ها، مقصدها..."
                               class="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none transition-all duration-300 relative z-10">
                        <button type="submit" class="relative z-10 flex-shrink-0">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-slate-600 transition-all duration-300 group-focus-within:text-[#159d9b] group-focus-within:scale-110" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                                <path stroke-linecap="round" stroke-linejoin="round" d="m21 21-6-6m2-5a7 7 0 1 0-14 0 7 7 0 0 0 14 0z"/>
                            </svg>
                        </button>
                    </form>
                </div>

                <a href="https://boomiro.com" target="_blank" rel="noopener"
                   class="group relative hidden items-center gap-2 rounded-2xl bg-gradient-to-r from-[#159d9b] to-[#13b3b1] px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-[#159d9b]/40 transition-all duration-500 hover:shadow-xl hover:shadow-[#159d9b]/60 hover:scale-105 hover:-translate-y-1 lg:inline-flex"
                   data-motion-hover="lift">
                    <span class="relative z-10 transition-transform duration-300 group-hover:translate-x-1">شروع سفر</span>
                    <svg xmlns="http://www.w3.org/2000/svg" class="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M9 5h10v10M5 19 19 5"/>
                    </svg>
                    <div class="absolute inset-0 rounded-2xl bg-gradient-to-r from-white/0 to-white/0 opacity-0 transition-opacity duration-300 group-hover:from-white/20 group-hover:to-white/10 group-hover:opacity-100"></div>
                </a>

                <button class="group inline-flex items-center justify-center rounded-2xl border border-slate-200 bg-white/90 backdrop-blur-xl p-3 text-slate-900 shadow-lg transition-all duration-300 hover:border-[#159d9b] hover:text-[#159d9b] hover:scale-105 lg:hidden"
                        @click="openMenu = !openMenu"
                        :class="isScrolled ? 'bg-white/95 shadow-xl' : 'bg-white/80'">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 transition-transform duration-300 group-hover:scale-110" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16"/>
                    </svg>
                </button>
            </div>
        </div>

        <div x-cloak x-show="openMenu" 
             x-transition:enter="transition ease-out duration-300"
             x-transition:enter-start="opacity-0 -translate-y-4"
             x-transition:enter-end="opacity-100 translate-y-0"
             x-transition:leave="transition ease-in duration-200"
             x-transition:leave-start="opacity-100 translate-y-0"
             x-transition:leave-end="opacity-0 -translate-y-4"
             class="border-t border-slate-200/60 bg-white/95 backdrop-blur-2xl lg:hidden">
            <div class="mx-auto max-w-7xl space-y-4 px-4 pb-6 pt-4 sm:px-6">
                <form action="{{ route('filamentblog.post.search') }}" method="GET"
                      class="relative flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 transition-all duration-300 focus-within:border-[#159d9b] focus-within:bg-white">
                    <input type="text"
                           name="query"
                           value="{{ request()->get('query') }}"
                           placeholder="جستجوی سریع..."
                           class="w-full bg-transparent text-slate-900 placeholder:text-slate-500 focus:outline-none relative z-10">
                    <button type="submit" class="relative z-10 flex-shrink-0">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-slate-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                            <path stroke-linecap="round" stroke-linejoin="round" d="m21 21-6-6m2-5a7 7 0 1 0-14 0 7 7 0 0 0 14 0z"/>
                        </svg>
                    </button>
                </form>
                <div class="grid gap-3 text-sm text-slate-700">
                    <a href="https://boomiro.com/accommodations" class="group rounded-2xl border border-slate-200 bg-white px-4 py-3 transition-all duration-300 hover:border-[#159d9b] hover:text-[#159d9b] hover:scale-105">
                        <span class="font-semibold">اقامتگاه</span>
                    </a>
                    <a href="https://boomiro.com/tours" class="group rounded-2xl border border-slate-200 bg-white px-4 py-3 transition-all duration-300 hover:border-[#159d9b] hover:text-[#159d9b] hover:scale-105">
                        <span class="font-semibold">تور</span>
                    </a>
                    <a href="{{ route('filamentblog.post.index') }}" class="group rounded-2xl border border-slate-200 bg-white px-4 py-3 transition-all duration-300 hover:border-[#159d9b] hover:text-[#159d9b] hover:scale-105">
                        <span class="font-semibold">وبلاگ</span>
                    </a>
                    <div class="rounded-3xl border border-slate-200 bg-white p-4 text-slate-900 shadow-lg">
                        <x-blog-header-category />
                    </div>
                </div>
            </div>
        </div>
    </div>
</header>
