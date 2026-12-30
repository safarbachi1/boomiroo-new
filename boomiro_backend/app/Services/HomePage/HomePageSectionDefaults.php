<?php

namespace App\Services\HomePage;

class HomePageSectionDefaults
{
    /**
     * @return array<string, array<string, mixed>>
     */
    public static function defaults(): array
    {
        return collect(self::definitions())
            ->mapWithKeys(fn (array $definition, string $key): array => [
                $key => $definition['defaults'],
            ])
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    public static function sectionMeta(string $key): array
    {
        $definition = self::definitions()[$key] ?? [];

        return [
            'key' => $key,
            'label' => $definition['label'] ?? $key,
            'description' => $definition['description'] ?? '',
            'icon' => $definition['icon'] ?? 'heroicon-o-squares-2x2',
            'type' => $definition['type'] ?? 'generic',
            'preview_type' => $definition['preview_type'] ?? 'list',
        ];
    }

    /**
     * @return array<string, array<string, mixed>>
     */
    public static function definitions(): array
    {
        return [
            'registration_banner' => [
                'label' => 'بنر ثبت‌نام',
                'description' => 'بنر بالای صفحه برای دعوت به ثبت‌نام',
                'icon' => 'heroicon-o-photo',
                'type' => 'banner',
                'preview_type' => 'banner',
                'defaults' => [
                    'enabled' => true,
                    'banner_id' => null,
                    'banner_type' => 'registration',
                    'position' => null,
                ],
            ],
            'advertisements_banner' => [
                'label' => 'بنر تبلیغات',
                'description' => 'بنر آگهی‌های تبلیغاتی صفحه اصلی',
                'icon' => 'heroicon-o-megaphone',
                'type' => 'banner',
                'preview_type' => 'banner',
                'defaults' => [
                    'enabled' => true,
                    'banner_id' => null,
                    'banner_type' => 'home',
                    'position' => 'advertisements',
                ],
            ],
            'home_stats' => [
                'label' => 'آمار و متن صفحه اصلی',
                'description' => 'کارت‌های آماری (اقامتگاه، تور، راهنما، مشتری)',
                'icon' => 'heroicon-o-chart-bar-square',
                'type' => 'stats',
                'preview_type' => 'stats',
                'defaults' => [
                    'enabled' => true,
                    'accommodations_count' => null,
                    'tours_count' => null,
                    'guides_count' => null,
                    'customers_count' => null,
                ],
            ],
            'popular_provinces' => [
                'label' => 'مقاصد پرطرفدار',
                'description' => 'استان‌های محبوب با آمار اقامتگاه و تور — کلید popular_provinces در API',
                'icon' => 'heroicon-o-map-pin',
                'type' => 'provinces',
                'preview_type' => 'provinces',
                'defaults' => [
                    'enabled' => true,
                    'limit' => 6,
                    'province_ids' => config('home_page.popular_province_ids', [13, 15, 17, 54, 77, 61, 76]),
                    'ordered_ids' => [],
                ],
            ],
            'latest_tours' => [
                'label' => 'جدیدترین تورهای بومیرو',
                'description' => 'آخرین تورهای منتشر شده',
                'icon' => 'heroicon-o-globe-asia-australia',
                'type' => 'tour',
                'preview_type' => 'list',
                'defaults' => [
                    'enabled' => true,
                    'limit' => 6,
                    'sort_by' => 'created_at',
                    'featured_only' => false,
                    'category_id' => null,
                    'ordered_ids' => [],
                ],
            ],
            'featured_tours' => [
                'label' => 'تورهای ویژه',
                'description' => 'تورهایی که به عنوان ویژه علامت‌گذاری شده‌اند',
                'icon' => 'heroicon-o-star',
                'type' => 'tour',
                'preview_type' => 'list',
                'defaults' => [
                    'enabled' => true,
                    'limit' => 6,
                    'sort_by' => 'created_at',
                    'featured_only' => true,
                    'category_id' => null,
                    'ordered_ids' => [],
                ],
            ],
            'north_accommodations' => [
                'label' => 'اقامتگاه‌های شمال',
                'description' => 'اقامتگاه‌های استان‌های شمالی کشور',
                'icon' => 'heroicon-o-home-modern',
                'type' => 'accommodation',
                'preview_type' => 'list',
                'defaults' => [
                    'enabled' => true,
                    'limit' => 6,
                    'sort_by' => 'created_at',
                    'province_ids' => config('home_page.north_province_ids', [13, 15, 17]),
                    'city_id' => null,
                    'requires_approval' => null,
                    'has_discount' => false,
                    'ordered_ids' => [],
                ],
            ],
            'south_accommodations' => [
                'label' => 'اقامتگاه‌های جنوب',
                'description' => 'اقامتگاه‌های استان‌های جنوبی کشور',
                'icon' => 'heroicon-o-sun',
                'type' => 'accommodation',
                'preview_type' => 'list',
                'defaults' => [
                    'enabled' => true,
                    'limit' => 6,
                    'sort_by' => 'created_at',
                    'province_ids' => config('home_page.south_province_ids', [54, 77, 61, 76]),
                    'city_id' => null,
                    'requires_approval' => null,
                    'has_discount' => false,
                    'ordered_ids' => [],
                ],
            ],
            'instant_bookings' => [
                'label' => 'رزرو فوری سراسر کشور',
                'description' => 'اقامتگاه‌های بدون نیاز به تأیید میزبان',
                'icon' => 'heroicon-o-bolt',
                'type' => 'accommodation',
                'preview_type' => 'list',
                'defaults' => [
                    'enabled' => true,
                    'limit' => 6,
                    'sort_by' => 'created_at',
                    'province_ids' => [],
                    'city_id' => null,
                    'requires_approval' => false,
                    'has_discount' => false,
                    'ordered_ids' => [],
                ],
            ],
            'amazing_discounts' => [
                'label' => 'تخفیف‌های سفرانگیز',
                'description' => 'اقامتگاه‌ها با بیشترین درصد تخفیف',
                'icon' => 'heroicon-o-tag',
                'type' => 'accommodation',
                'preview_type' => 'list',
                'defaults' => [
                    'enabled' => true,
                    'limit' => 8,
                    'sort_by' => 'discount',
                    'province_ids' => [],
                    'city_id' => null,
                    'requires_approval' => null,
                    'has_discount' => true,
                    'ordered_ids' => [],
                ],
            ],
            'companion_reviews' => [
                'label' => 'نظر همراهان بومیرو',
                'description' => 'نظرات ثابت یا نظرات واقعی کاربران',
                'icon' => 'heroicon-o-chat-bubble-left-right',
                'type' => 'reviews',
                'preview_type' => 'reviews',
                'defaults' => [
                    'enabled' => true,
                    'limit' => 6,
                    'source' => 'static',
                    'sort_by' => 'created_at',
                    'passenger_id' => null,
                    'accommodation_id' => null,
                    'min_rating' => null,
                    'ordered_ids' => [],
                ],
            ],
            'latest_posts' => [
                'label' => 'مجله خبری بومیرو',
                'description' => 'آخرین مطالب منتشر شده بلاگ',
                'icon' => 'heroicon-o-newspaper',
                'type' => 'posts',
                'preview_type' => 'list',
                'defaults' => [
                    'enabled' => true,
                    'limit' => 6,
                    'sort_by' => 'published_at',
                    'category_id' => null,
                    'ordered_ids' => [],
                ],
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    public static function sortOptions(string $type): array
    {
        return match ($type) {
            'accommodation' => [
                'created_at' => 'جدیدترین (تاریخ ایجاد)',
                'newest' => 'تازه‌ترین',
                'reservations' => 'پربازدید / بیشترین رزرو',
            ],
            'tour' => [
                'created_at' => 'جدیدترین',
                'newest' => 'تازه‌ترین',
                'reservations' => 'بیشترین رزرو',
            ],
            'posts' => [
                'published_at' => 'تاریخ انتشار',
                'created_at' => 'تاریخ ایجاد',
            ],
            'reviews' => [
                'created_at' => 'جدیدترین',
                'rating' => 'بیشترین امتیاز',
            ],
            default => [],
        };
    }
}
