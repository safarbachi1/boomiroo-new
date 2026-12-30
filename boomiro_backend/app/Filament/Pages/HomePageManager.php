<?php

namespace App\Filament\Pages;

use App\Models\Banner;
use App\Models\HomePageSetting;
use App\Models\Location\City;
use App\Models\Location\Province;
use App\Models\Passenger;
use App\Models\TourCategory;
use App\Services\HomePage\HomePageDataService;
use App\Services\HomePage\HomePageSectionDefaults;
use Filament\Notifications\Notification;
use Filament\Pages\Page;
use Firefly\FilamentBlog\Models\Category;
use Illuminate\Support\Facades\Auth;

class HomePageManager extends Page
{
    protected static ?string $navigationIcon = 'heroicon-o-home-modern';

    protected static ?string $navigationLabel = 'مدیریت صفحه اصلی';

    protected static ?string $title = '';

    protected static ?string $navigationGroup = 'محتوا';

    protected static ?int $navigationSort = 1;

    protected static string $view = 'filament.pages.home-page-manager';

    public array $sections = [];

    public int $cacheDurationHours = 3;

    public ?string $activeSection = null;

    public bool $showPreview = true;

    public bool $showApiPreview = false;

    public bool $showGuide = true;

    public ?string $apiPreviewJson = null;

    public array $previewData = [];

    public string $itemSearch = '';

    public array $searchResults = [];

    public array $bannerOptions = [];

    public array $passengerOptions = [];

    /** @var array<int, string> */
    public array $provinceOptions = [];

    /** @var array<string, array<int, string>> */
    public array $cityOptionsBySection = [];

    /** @var array<int, string> */
    public array $blogCategoryOptions = [];

    /** @var array<int, string> */
    public array $tourCategoryOptions = [];

    public function mount(HomePageDataService $homePageDataService): void
    {
        $setting = HomePageSetting::current();
        $this->sections = $setting->allSections();
        $this->cacheDurationHours = $setting->cache_duration_hours;
        $this->activeSection = array_key_first($this->sections);

        $this->loadReferenceOptions();
        $this->refreshPreview($homePageDataService);
    }

    public function updated($name): void
    {
        if (! is_string($name) || ! str_starts_with($name, 'sections.')) {
            return;
        }

        if (preg_match('/^sections\.([^.]+)\./', $name, $matches) !== 1) {
            return;
        }

        $sectionKey = $matches[1];

        if ($sectionKey === 'companion_reviews' && str_ends_with($name, '.source')) {
            $this->sections['companion_reviews']['ordered_ids'] = [];
            $this->itemSearch = '';
            $this->searchResults = [];
        }

        if (str_ends_with($name, '.province_ids')) {
            $this->rebuildCityOptionsForSection($sectionKey);
        }

        $this->refreshSectionPreview($sectionKey);
    }

    public function updatedSectionsCompanionReviewsSource(): void
    {
        if (! isset($this->sections['companion_reviews'])) {
            return;
        }

        $this->sections['companion_reviews']['ordered_ids'] = [];
        $this->itemSearch = '';
        $this->searchResults = [];
        $this->refreshSectionPreview('companion_reviews');
    }

    public function togglePreview(): void
    {
        $this->showPreview = ! $this->showPreview;
    }

    public function toggleGuide(): void
    {
        $this->showGuide = ! $this->showGuide;
    }

    public function toggleApiPreview(HomePageDataService $homePageDataService): void
    {
        $this->showApiPreview = ! $this->showApiPreview;

        if ($this->showApiPreview) {
            $this->refreshApiPreview($homePageDataService);
        }
    }

    public function refreshApiPreview(?HomePageDataService $homePageDataService = null): void
    {
        $homePageDataService ??= app(HomePageDataService::class);

        $this->apiPreviewJson = json_encode(
            $homePageDataService->buildResolved(6),
            JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES,
        );
    }

    public function saveSettings(HomePageDataService $homePageDataService): void
    {
        $this->persistSettings();
        $homePageDataService->forgetCache();

        Notification::make()
            ->success()
            ->title('تنظیمات ذخیره شد')
            ->body('پیکربندی صفحه اصلی با موفقیت ذخیره شد. برای اعمال در API، کش را بازسازی کنید.')
            ->send();

        $this->refreshPreview($homePageDataService);

        if ($this->showApiPreview) {
            $this->refreshApiPreview($homePageDataService);
        }
    }

    public function clearCache(HomePageDataService $homePageDataService): void
    {
        $homePageDataService->forgetCache();

        Notification::make()
            ->success()
            ->title('کش پاک شد')
            ->body('کش داده‌های صفحه اصلی با موفقیت پاک شد.')
            ->send();
    }

    public function warmCache(HomePageDataService $homePageDataService): void
    {
        $this->persistSettings();
        $homePageDataService->warmCache(6);

        Notification::make()
            ->success()
            ->title('کش ساخته شد')
            ->body("داده صفحه اصلی برای {$this->cacheDurationHours} ساعت آینده کش شد.")
            ->send();

        if ($this->showApiPreview) {
            $this->refreshApiPreview($homePageDataService);
        }
    }

    public function refreshPreview(?HomePageDataService $homePageDataService = null): void
    {
        $homePageDataService ??= app(HomePageDataService::class);

        $this->previewData = collect($this->sections)
            ->map(fn (array $section, string $key): array => $homePageDataService->previewSectionBlock($key, $section))
            ->values()
            ->all();
    }

    public function refreshSectionPreview(string $sectionKey, ?HomePageDataService $homePageDataService = null): void
    {
        if (! isset($this->sections[$sectionKey])) {
            return;
        }

        $homePageDataService ??= app(HomePageDataService::class);
        $block = $homePageDataService->previewSectionBlock($sectionKey, $this->sections[$sectionKey]);

        $this->previewData = collect($this->previewData)
            ->map(fn (array $item): array => ($item['key'] ?? null) === $sectionKey ? $block : $item)
            ->values()
            ->all();
    }

    public function updateSectionOrder(string $sectionKey, array $orderedIds): void
    {
        if (! isset($this->sections[$sectionKey])) {
            return;
        }

        $this->sections[$sectionKey]['ordered_ids'] = array_values(array_map('intval', $orderedIds));
        $this->refreshSectionPreview($sectionKey);
    }

    public function updatedItemSearch(): void
    {
        $this->searchItems(app(HomePageDataService::class));
    }

    public function searchItems(HomePageDataService $homePageDataService): void
    {
        if (! $this->activeSection) {
            $this->searchResults = [];

            return;
        }

        $meta = HomePageSectionDefaults::sectionMeta($this->activeSection);
        $canSearch = in_array($meta['type'], ['accommodation', 'tour', 'posts', 'reviews', 'provinces'], true);

        if (! $canSearch) {
            $this->searchResults = [];

            return;
        }

        if (strlen(trim($this->itemSearch)) < 2) {
            $this->searchResults = [];

            return;
        }

        $this->searchResults = $homePageDataService->searchItemsForSection(
            $this->activeSection,
            $this->sections[$this->activeSection],
            trim($this->itemSearch),
        );
    }

    public function addItemToSection(string $sectionKey, int $itemId): void
    {
        if (! isset($this->sections[$sectionKey])) {
            return;
        }

        $orderedIds = $this->sections[$sectionKey]['ordered_ids'] ?? [];

        if (! in_array($itemId, $orderedIds, true)) {
            $orderedIds[] = $itemId;
        }

        $this->sections[$sectionKey]['ordered_ids'] = $orderedIds;
        $this->itemSearch = '';
        $this->searchResults = [];
        $this->refreshSectionPreview($sectionKey);

        Notification::make()
            ->success()
            ->title('آیتم اضافه شد')
            ->send();
    }

    public function removeItemFromSection(string $sectionKey, int $itemId): void
    {
        if (! isset($this->sections[$sectionKey])) {
            return;
        }

        $this->sections[$sectionKey]['ordered_ids'] = array_values(array_filter(
            $this->sections[$sectionKey]['ordered_ids'] ?? [],
            fn (int $id): bool => $id !== $itemId,
        ));

        $this->refreshSectionPreview($sectionKey);
    }

    public function resetSectionOrder(string $sectionKey): void
    {
        if (! isset($this->sections[$sectionKey])) {
            return;
        }

        $this->sections[$sectionKey]['ordered_ids'] = [];
        $this->refreshSectionPreview($sectionKey);
    }

    public function toggleProvinceFilter(string $sectionKey, int $provinceId): void
    {
        if (! isset($this->sections[$sectionKey])) {
            return;
        }

        $ids = $this->sections[$sectionKey]['province_ids'] ?? [];
        $ids = in_array($provinceId, $ids, true)
            ? array_values(array_filter($ids, fn (int $id): bool => $id !== $provinceId))
            : array_merge($ids, [$provinceId]);

        $this->sections[$sectionKey]['province_ids'] = array_values(array_unique($ids));
        $this->rebuildCityOptionsForSection($sectionKey);
        $this->refreshSectionPreview($sectionKey);
    }

    public function resetProvinceFilters(string $sectionKey): void
    {
        if (! isset($this->sections[$sectionKey])) {
            return;
        }

        $defaults = HomePageSectionDefaults::defaults();
        $this->sections[$sectionKey]['province_ids'] = $defaults[$sectionKey]['province_ids'] ?? [];
        $this->rebuildCityOptionsForSection($sectionKey);
        $this->refreshSectionPreview($sectionKey);
    }

    public static function canAccess(): bool
    {
        return (bool) Auth::user()?->isSuperAdmin();
    }

    protected function persistSettings(): void
    {
        $setting = HomePageSetting::current();
        $payload = collect($this->sections)
            ->map(fn (array $section): array => collect($section)
                ->except(['key', 'label', 'description', 'icon', 'type', 'preview_type'])
                ->all())
            ->all();

        $setting->update([
            'sections' => $payload,
            'cache_duration_hours' => max(1, min(168, $this->cacheDurationHours)),
        ]);
    }

    protected function loadReferenceOptions(): void
    {
        $this->bannerOptions = Banner::query()
            ->where('is_active', true)
            ->orderByDesc('created_at')
            ->get(['id', 'title', 'type', 'position'])
            ->map(fn (Banner $banner): array => [
                'id' => $banner->id,
                'label' => "{$banner->title} ({$banner->type}".($banner->position ? " · {$banner->position}" : '').')',
            ])
            ->all();

        $this->passengerOptions = Passenger::query()
            ->where('type', Passenger::TYPE_TRAVELER)
            ->orderByDesc('created_at')
            ->limit(200)
            ->pluck('full_name', 'id')
            ->all();

        $this->provinceOptions = Province::query()
            ->orderBy('name')
            ->pluck('name', 'id')
            ->all();

        $this->blogCategoryOptions = Category::query()
            ->orderBy('name')
            ->pluck('name', 'id')
            ->all();

        $this->tourCategoryOptions = TourCategory::query()
            ->orderBy('name')
            ->pluck('name', 'id')
            ->all();

        $this->buildCityOptionsBySection();
    }

    protected function buildCityOptionsBySection(): void
    {
        $allCities = City::query()
            ->orderBy('name')
            ->limit(500)
            ->get(['id', 'name', 'province_id']);

        $this->cityOptionsBySection = collect($this->sections)
            ->mapWithKeys(function (array $section, string $key) use ($allCities): array {
                $provinceIds = $section['province_ids'] ?? [];

                $cities = $allCities->when(
                    ! empty($provinceIds),
                    fn ($collection) => $collection->whereIn('province_id', $provinceIds),
                );

                return [$key => $cities->pluck('name', 'id')->all()];
            })
            ->all();
    }

    protected function rebuildCityOptionsForSection(string $sectionKey): void
    {
        if (! isset($this->sections[$sectionKey])) {
            return;
        }

        $provinceIds = $this->sections[$sectionKey]['province_ids'] ?? [];

        $this->cityOptionsBySection[$sectionKey] = City::query()
            ->when(! empty($provinceIds), fn ($query) => $query->whereIn('province_id', $provinceIds))
            ->orderBy('name')
            ->limit(300)
            ->pluck('name', 'id')
            ->all();
    }
}
