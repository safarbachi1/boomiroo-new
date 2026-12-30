@php
    $sectionConfig = $sections[$sectionKey];
    $previewBlock = collect($previewData)->firstWhere('key', $sectionKey);
    $sortOptions = \App\Services\HomePage\HomePageSectionDefaults::sortOptions($meta['type']);
    $showBlogCategoryFilter = $sectionKey === 'latest_posts';
    $showTourCategoryFilter = in_array($sectionKey, ['latest_tours', 'featured_tours'], true);
    $showCityFilter = $meta['type'] === 'accommodation';
    $showProvinceFilters = in_array($sectionKey, [
        'north_accommodations',
        'south_accommodations',
        'instant_bookings',
        'amazing_discounts',
        'popular_provinces',
    ], true);
    $canSearchItems = in_array($meta['type'], ['accommodation', 'tour', 'posts', 'reviews', 'provinces'], true);
    $searchPlaceholder = match ($meta['type']) {
        'accommodation' => 'جستجوی اقامتگاه (نام یا شناسه)...',
        'tour' => 'جستجوی تور (عنوان یا شناسه)...',
        'posts' => 'جستجوی مطلب بلاگ...',
        'reviews' => 'جستجوی نظر (متن، کاربر، اقامتگاه)...',
        'provinces' => 'جستجوی استان...',
        default => 'جستجو...',
    };
    $sectionCityOptions = $cityOptionsBySection[$sectionKey] ?? [];
@endphp

<div class="space-y-6" wire:key="editor-panel-{{ $sectionKey }}">
    <section class="rounded-[28px] border border-white/30 bg-white/95 p-6 shadow-xl ring-1 ring-primary-100/30 dark:border-slate-700/60 dark:bg-slate-900/80">
        <header class="mb-6 flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
            <div>
                <h2 class="text-xl font-bold text-slate-800 dark:text-slate-100">{{ $meta['label'] }}</h2>
                <p class="text-sm text-slate-500">{{ $meta['description'] }}</p>
            </div>
            <label class="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-2 dark:border-slate-700">
                <input wire:model.live.debounce.500ms="sections.{{ $sectionKey }}.enabled" type="checkbox" class="rounded border-slate-300 text-primary-600" />
                <span class="text-sm font-semibold text-slate-700 dark:text-slate-200">فعال در API</span>
            </label>
        </header>

        <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            @if (isset($sectionConfig['limit']))
                <label class="flex flex-col gap-2">
                    <span class="text-xs font-semibold text-slate-400">تعداد نمایش</span>
                    <input wire:model.live.debounce.500ms="sections.{{ $sectionKey }}.limit" type="number" min="1" max="24" class="rounded-2xl border border-slate-200 px-4 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100" />
                </label>
            @endif

            @if (! empty($sortOptions))
                <label class="flex flex-col gap-2">
                    <span class="text-xs font-semibold text-slate-400">مرتب‌سازی خودکار</span>
                    <select wire:model.live.debounce.500ms="sections.{{ $sectionKey }}.sort_by" class="rounded-2xl border border-slate-200 px-4 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                        @foreach ($sortOptions as $value => $label)
                            <option value="{{ $value }}">{{ $label }}</option>
                        @endforeach
                    </select>
                </label>
            @endif

            @if ($meta['type'] === 'banner')
                <label class="flex flex-col gap-2 md:col-span-2">
                    <span class="text-xs font-semibold text-slate-400">انتخاب بنر</span>
                    <select wire:model.live.debounce.500ms="sections.{{ $sectionKey }}.banner_id" class="rounded-2xl border border-slate-200 px-4 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                        <option value="">خودکار</option>
                        @foreach ($bannerOptions as $banner)
                            <option value="{{ $banner['id'] }}">{{ $banner['label'] }}</option>
                        @endforeach
                    </select>
                </label>
                @if ($previewBlock['banner'] ?? null)
                    <div class="md:col-span-3 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700">
                        @if ($previewBlock['banner']['image_desktop'])
                            <img src="{{ $previewBlock['banner']['image_desktop'] }}" class="h-36 w-full object-cover" alt="" />
                        @endif
                        <div class="p-4">
                            <p class="font-bold">{{ $previewBlock['banner']['title'] }}</p>
                            <p class="text-sm text-slate-500">{{ $previewBlock['banner']['description'] }}</p>
                        </div>
                    </div>
                @endif
            @endif

            @if ($meta['type'] === 'stats')
                @foreach (['accommodations_count' => 'اقامتگاه', 'tours_count' => 'تور', 'guides_count' => 'راهنما', 'customers_count' => 'مشتری'] as $field => $label)
                    <label class="flex flex-col gap-2">
                        <span class="text-xs font-semibold text-slate-400">{{ $label }} (خالی = خودکار)</span>
                        <input wire:model.live.debounce.500ms="sections.{{ $sectionKey }}.{{ $field }}" type="number" min="0" placeholder="خودکار" class="rounded-2xl border border-slate-200 px-4 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100" />
                    </label>
                @endforeach
            @endif

            @if ($showBlogCategoryFilter)
                <label class="flex flex-col gap-2">
                    <span class="text-xs font-semibold text-slate-400">دسته‌بندی بلاگ</span>
                    <select wire:model.live.debounce.500ms="sections.{{ $sectionKey }}.category_id" class="rounded-2xl border border-slate-200 px-4 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                        <option value="">همه دسته‌ها</option>
                        @foreach ($blogCategoryOptions as $id => $name)
                            <option value="{{ $id }}">{{ $name }}</option>
                        @endforeach
                    </select>
                </label>
            @endif

            @if ($showTourCategoryFilter)
                <label class="flex flex-col gap-2">
                    <span class="text-xs font-semibold text-slate-400">دسته‌بندی تور</span>
                    <select wire:model.live.debounce.500ms="sections.{{ $sectionKey }}.category_id" class="rounded-2xl border border-slate-200 px-4 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                        <option value="">همه دسته‌ها</option>
                        @foreach ($tourCategoryOptions as $id => $name)
                            <option value="{{ $id }}">{{ $name }}</option>
                        @endforeach
                    </select>
                </label>
            @endif

            @if ($showCityFilter)
                <label class="flex flex-col gap-2">
                    <span class="text-xs font-semibold text-slate-400">فیلتر شهر</span>
                    <select wire:model.live.debounce.500ms="sections.{{ $sectionKey }}.city_id" class="rounded-2xl border border-slate-200 px-4 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                        <option value="">همه شهرها</option>
                        @foreach ($sectionCityOptions as $id => $name)
                            <option value="{{ $id }}">{{ $name }}</option>
                        @endforeach
                    </select>
                </label>
            @endif

            @if ($meta['type'] === 'reviews')
                <label class="flex flex-col gap-2">
                    <span class="text-xs font-semibold text-slate-400">منبع نظرات</span>
                    <select wire:model.live.debounce.500ms="sections.{{ $sectionKey }}.source" class="rounded-2xl border border-slate-200 px-4 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                        <option value="static">ثابت (CompanionReview)</option>
                        <option value="real">واقعی (Review API)</option>
                    </select>
                </label>
                @if (($sectionConfig['source'] ?? 'static') === 'real')
                    <label class="flex flex-col gap-2">
                        <span class="text-xs font-semibold text-slate-400">فیلتر کاربر</span>
                        <select wire:model.live.debounce.500ms="sections.{{ $sectionKey }}.passenger_id" class="rounded-2xl border border-slate-200 px-4 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                            <option value="">همه</option>
                            @foreach ($passengerOptions as $id => $name)
                                <option value="{{ $id }}">{{ $name }}</option>
                            @endforeach
                        </select>
                    </label>
                    <label class="flex flex-col gap-2">
                        <span class="text-xs font-semibold text-slate-400">فیلتر اقامتگاه</span>
                        <input wire:model.live.debounce.500ms="sections.{{ $sectionKey }}.accommodation_id" type="number" placeholder="شناسه اقامتگاه" class="rounded-2xl border border-slate-200 px-4 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100" />
                    </label>
                    <label class="flex flex-col gap-2">
                        <span class="text-xs font-semibold text-slate-400">حداقل امتیاز</span>
                        <select wire:model.live.debounce.500ms="sections.{{ $sectionKey }}.min_rating" class="rounded-2xl border border-slate-200 px-4 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                            <option value="">بدون فیلتر</option>
                            @for ($i = 5; $i >= 1; $i--)
                                <option value="{{ $i }}">{{ $i }}+ ستاره</option>
                            @endfor
                        </select>
                    </label>
                @endif
            @endif
        </div>

        @if ($showProvinceFilters)
            <div class="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/50">
                <div class="mb-3 flex items-center justify-between">
                    <span class="text-xs font-semibold uppercase tracking-wide text-slate-400">فیلتر استان‌ها</span>
                    <button wire:click="resetProvinceFilters('{{ $sectionKey }}')" type="button" class="text-xs font-semibold text-primary-600 hover:underline">بازنشانی</button>
                </div>
                <div class="flex flex-wrap gap-2">
                    @foreach ($provinceOptions as $id => $name)
                        @php $selected = in_array($id, $sectionConfig['province_ids'] ?? [], true); @endphp
                        <button wire:click="toggleProvinceFilter('{{ $sectionKey }}', {{ $id }})" type="button" @class([
                            'rounded-full px-3 py-1.5 text-xs font-semibold transition',
                            'bg-primary-600 text-white shadow' => $selected,
                            'bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-primary-300 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-600' => ! $selected,
                        ])>{{ $name }}</button>
                    @endforeach
                </div>
            </div>
        @endif
    </section>

    @if (in_array($meta['preview_type'], ['list', 'reviews', 'provinces'], true))
        <section
            class="rounded-[28px] border border-slate-200/70 bg-white/95 p-6 shadow-xl dark:border-slate-700/60 dark:bg-slate-900/80"
            x-data="homeSectionSortable('{{ $sectionKey }}')"
            wire:key="sortable-{{ $sectionKey }}"
        >
            <header class="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                    <h3 class="text-lg font-semibold text-slate-800 dark:text-slate-100">ترتیب آیتم‌ها — Drag & Drop</h3>
                    <p class="text-sm text-slate-500">آیتم‌های پین‌شده اولویت دارند؛ بقیه با مرتب‌سازی خودکار پر می‌شوند.</p>
                </div>
                <button wire:click="resetSectionOrder('{{ $sectionKey }}')" type="button" class="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300">
                    <x-filament::icon icon="heroicon-o-arrow-path" class="h-4 w-4" /> بازنشانی ترتیب
                </button>
            </header>

            @if ($canSearchItems)
                <div class="mb-5" x-show="$root.isActive(@js($sectionKey))" x-cloak>
                    <input
                        wire:model.live.debounce.400ms="itemSearch"
                        type="search"
                        placeholder="{{ $searchPlaceholder }}"
                        class="w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                </div>

                @if (! empty($searchResults) && $activeSection === $sectionKey)
                    <div class="mb-5 rounded-2xl border border-primary-100 bg-primary-50/50 p-3 dark:border-primary-500/30 dark:bg-primary-500/10">
                        <p class="mb-2 text-xs font-semibold text-primary-700 dark:text-primary-200">نتایج جستجو</p>
                        <div class="max-h-64 space-y-2 overflow-y-auto">
                            @foreach ($searchResults as $result)
                                <div class="flex items-center justify-between gap-3 rounded-xl bg-white px-3 py-2 dark:bg-slate-900">
                                    <div class="flex min-w-0 items-center gap-3">
                                        @if (! empty($result['image']))
                                            <img src="{{ $result['image'] }}" alt="" class="h-10 w-10 rounded-lg object-cover" />
                                        @else
                                            <div class="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-100 text-xs font-bold text-primary-700">#{{ $result['id'] }}</div>
                                        @endif
                                        <div class="min-w-0">
                                            <p class="truncate text-sm font-semibold">{{ $result['name'] }}</p>
                                            <p class="truncate text-xs text-slate-500">
                                                #{{ $result['id'] }}
                                                @if ($result['province']) · {{ $result['province'] }} @endif
                                                @if ($result['city']) · {{ $result['city'] }} @endif
                                            </p>
                                        </div>
                                    </div>
                                    <div class="flex shrink-0 items-center gap-2">
                                        @if (! empty($result['admin_url']))
                                            <a
                                                href="{{ $result['admin_url'] }}"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                class="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
                                            >
                                                اطلاعات بیشتر
                                            </a>
                                        @endif
                                        <button wire:click="addItemToSection('{{ $sectionKey }}', {{ $result['id'] }})" type="button" class="rounded-xl bg-primary-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-700">افزودن</button>
                                    </div>
                                </div>
                            @endforeach
                        </div>
                    </div>
                @endif
            @endif

            <ul x-ref="list" class="space-y-3">
                @forelse ($previewBlock['items'] ?? [] as $item)
                    <li data-id="{{ $item['id'] }}" class="flex items-center gap-4 rounded-2xl border border-slate-200 bg-gradient-to-l from-white to-slate-50 px-4 py-3 shadow-sm dark:border-slate-700 dark:from-slate-900 dark:to-slate-800">
                        <button type="button" class="drag-handle cursor-grab text-slate-400 hover:text-primary-600 active:cursor-grabbing">
                            <x-filament::icon icon="heroicon-o-bars-3" class="h-5 w-5" />
                        </button>
                        @if (! empty($item['image']))
                            <img src="{{ $item['image'] }}" alt="" class="h-14 w-14 rounded-xl object-cover" />
                        @else
                            <div class="flex h-14 w-14 items-center justify-center rounded-xl bg-primary-100 text-sm font-bold text-primary-700">#{{ $item['id'] }}</div>
                        @endif
                        <div class="min-w-0 flex-1">
                            <p class="truncate font-semibold text-slate-800 dark:text-slate-100">{{ $item['title'] ?? '—' }}</p>
                            <p class="truncate text-sm text-slate-500">{{ $item['subtitle'] ?? '' }}</p>
                            @if (! empty($item['rating']))
                                <p class="text-xs text-amber-600">★ {{ $item['rating'] }}</p>
                            @endif
                        </div>
                        <div class="flex shrink-0 items-center gap-2">
                            @if (! empty($item['admin_url']))
                                <a
                                    href="{{ $item['admin_url'] }}"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    class="rounded-xl border border-primary-200 px-3 py-1.5 text-xs font-semibold text-primary-700 transition hover:bg-primary-50 dark:border-primary-500/40 dark:text-primary-200 dark:hover:bg-primary-500/10"
                                >
                                    اطلاعات بیشتر
                                </a>
                            @endif
                            <button wire:click="removeItemFromSection('{{ $sectionKey }}', {{ $item['id'] }})" type="button" class="rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-500/40 dark:text-rose-300">حذف</button>
                        </div>
                    </li>
                @empty
                    <li class="rounded-2xl border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-400">ترتیب خودکار — یا از جستجو آیتم پین کنید</li>
                @endforelse
            </ul>
        </section>
    @endif
</div>
