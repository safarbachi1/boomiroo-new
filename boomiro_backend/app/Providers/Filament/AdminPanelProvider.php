<?php

namespace App\Providers\Filament;

use App\Enums\QuestionTypes;
use App\Filament\Pages;
use App\Filament\Pages\Auth\Login;
use App\Filament\Pages\Auth\OtpRegister;
use App\Filament\Resources\Organization\OrganizationResource\Pages\EditOrganization;
use App\Filament\Resources\Question\FirstAuditResource;
use App\Filament\Resources\Question\FirstAuditResource\Pages\CreateFirstAudit;
use App\Filament\Resources\Question\ServiceRequestResource;
use App\Filament\Widgets;
use App\Models\Organization\Organization;
use App\Plugins\ArchivablePlugin\ArchivablePlugin;
use App\Plugins\AuthUIEnhancerPlugin\AuthUIEnhancerPlugin;
use App\Plugins\PdfViewerPlugin\PdfViewer;
use App\Plugins\PdfViewerPlugin\PdfViewerPlugin;
use App\Filament\Pages\HomePageManager;
use Ariaieboy\Jalali\Jalali;
use App\Services\HolidayService;
use BezhanSalleh\FilamentShield\FilamentShieldPlugin;
use Devonab\FilamentEasyFooter\EasyFooterPlugin;
use Filament\Http\Middleware\Authenticate;
use Filament\Http\Middleware\DisableBladeIconComponents;
use Filament\Http\Middleware\DispatchServingFilamentEvent;
use Filament\Navigation\MenuItem;
use Filament\Navigation\NavigationItem;
use Filament\Panel;
use Filament\PanelProvider;
use Filament\Support\Colors\Color;
use Filament\Support\Enums\Platform;
use Filament\View\PanelsRenderHook;
use Firefly\FilamentBlog\Blog;
use Hasnayeen\Themes\ThemesPlugin;
use Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse;
use Illuminate\Cookie\Middleware\EncryptCookies;
use Illuminate\Foundation\Http\Middleware\VerifyCsrfToken;
use Illuminate\Routing\Middleware\SubstituteBindings;
use Illuminate\Session\Middleware\AuthenticateSession;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\HtmlString;
use Illuminate\View\Middleware\ShareErrorsFromSession;
use Joaopaulolndev\FilamentEditProfile\FilamentEditProfilePlugin;
use Joaopaulolndev\FilamentEditProfile\Pages\EditProfilePage;
use Joaopaulolndev\FilamentPdfViewer\FilamentPdfViewerPlugin;
use Rmsramos\Activitylog\ActivitylogPlugin;
use function App\Support\setting;
use Filament\Support\Facades\FilamentView;
use Illuminate\Support\Facades\Blade;
use Filament\Navigation\NavigationGroup;


class AdminPanelProvider extends PanelProvider
{
    public function panel(Panel $panel): Panel
    {
        return $panel
            ->default()
            ->spa()
            ->id('admin')
            ->path('admin')
            ->login(Login::class)
            // ->registration(OtpRegister::class)
            ->passwordReset()
            ->spa()
            ->colors([
                ...self::color(),
            ])
            ->discoverResources(in: app_path('Filament/Resources'), for: 'App\\Filament\\Resources')
            ->discoverPages(in: app_path('Filament/Pages'), for: 'App\\Filament\\Pages')
            ->pages([Pages\Dashboard::class])
            ->discoverWidgets(in: app_path('Filament/Widgets'), for: 'App\\Filament\\Widgets')
            ->widgets([
                Widgets\SloganImagesWidget::class,
                Widgets\SingleImageWidget::class,
            ])
            ->middleware([
                EncryptCookies::class,
                AddQueuedCookiesToResponse::class,
                StartSession::class,
                AuthenticateSession::class,
                ShareErrorsFromSession::class,
                VerifyCsrfToken::class,
                SubstituteBindings::class,
                DisableBladeIconComponents::class,
                DispatchServingFilamentEvent::class,
            ])
            ->authMiddleware([
                Authenticate::class,
            ])
            ->userMenuItems([
                'profile' => MenuItem::make()
                    ->label(fn() => auth()->user()->name)
                    ->url(fn(): string => EditProfilePage::getUrl())
                    ->icon('heroicon-m-user-circle')
                //If you are using tenancy need to check with the visible method where ->company() is the relation between the user and tenancy model as you called
                // ->visible(function (): bool {
                //     return auth()->user()->company()->exists();
                // }),
            ])
            ->globalSearchKeyBindings(['command+k', 'ctrl+k'])
            ->globalSearchFieldSuffix(fn(): ?string => match (Platform::detect()) {
                Platform::Windows, Platform::Linux => 'CTRL+K',
                Platform::Mac                      => '⌘K',
                default                            => null,
            })
            ->databaseNotifications()
            ->collapsibleNavigationGroups()
            ->renderHook(PanelsRenderHook::SIDEBAR_NAV_START, fn() => view('filament.components.navigation-filter'))
            ->renderHook(
                PanelsRenderHook::TOPBAR_START,
                function() {
                    // دریافت تاریخ شمسی امروز
                    $today = Jalali::now();
                    $year = $today->getYear();
                    $month = $today->getMonth();
                    $day = $today->getDay();

                    // استفاده از سرویس برای دریافت تعطیلات
                    $holidayService = new HolidayService();
                    $holidays = $holidayService->getHolidays($year, $month, $day);

                    // فرمت کردن تاریخ برای نمایش
                    $formattedDate = $today->format('d F Y');

                    // ارسال به ویو
                    return view('filament.components.header-holidays', [
                        'holidays' => $holidays,
                        'formattedDate' => $formattedDate
                    ]);
                },
            )
            ->renderHook(
                PanelsRenderHook::TOPBAR_START,
                fn (): \Illuminate\Contracts\View\View => view('filament.components.admin-version-banner', [
                    'homePageManagerUrl' => HomePageManager::getUrl(),
                    'canAccessHomePageManager' => HomePageManager::canAccess(),
                    'dashboardPath' => rtrim(parse_url(Pages\Dashboard::getUrl(), PHP_URL_PATH) ?: '/admin', '/'),
                ]),
            )
            ->plugins([
                Blog::make(),
                FilamentShieldPlugin::make()
                    ->sectionColumnSpan(1)
                    ->gridColumns(2)
                    ->checkboxListColumns(2),
                ThemesPlugin::make(),
                ActivitylogPlugin::make()->navigationItem(false),
                AuthUIEnhancerPlugin::make()
                    ->formPanelPosition('left')
                    // ->showEmptyPanelOnMobile(false)
                    ->emptyPanelBackgroundImageUrl(asset('images/auth-banner.png')),
                ArchivablePlugin::make(),
                FilamentEditProfilePlugin::make()
                    ->slug('my-profile')
                    ->setTitle('پروفایل من')
                    ->setNavigationLabel('My Profile')
                    ->setNavigationGroup('Group Profile')
                    ->setIcon('heroicon-o-user')
                    ->setSort(10)
                    ->canAccess(fn() => auth()->user()->id === 1)
                    ->shouldRegisterNavigation(false)
                    ->shouldShowEmailForm()
                    ->shouldShowDeleteAccountForm(false)
                    ->shouldShowBrowserSessionsForm()
                    ->shouldShowAvatarForm(),

                self::configureEaseFooterPlugin(),

                EasyFooterPlugin::make()
                    ->withFooterPosition('sidebar.footer')
                    ->withSentence(new HtmlString('<img src="' . Vite::asset('resources/assets/images/iracode.webp') . '" width="30"> نسخه 0.0.3'))
                    ->withLinks([
                        ['title' => 'طراحی و توسعه توسط ایراکد', 'url' => 'https://iracode.com'],
                    ]),
            ])
            ->unsavedChangesAlerts()
            ->sidebarWidth('17rem')
            ->collapsedSidebarWidth('4.5rem')
            ->sidebarFullyCollapsibleOnDesktop()
            ->globalSearchKeyBindings(['command+k', 'ctrl+k'])
            ->globalSearchFieldSuffix(fn(): ?string => match (Platform::detect()) {
                Platform::Windows, Platform::Linux => 'CTRL+K',
                Platform::Mac                      => '⌘K',
                default                            => null,
            })
            ->navigationGroups([
                NavigationGroup::make()
                    ->collapsed()
                    ->label(__('محتوا')),
            
                NavigationGroup::make()
                    ->collapsed()
                    ->label(__('Organizational information')),
            
                NavigationGroup::make()
                    ->collapsed()
                    ->label(__('Users management')),
            
                NavigationGroup::make()
                    ->collapsed()
                    ->label(__('Settings')),
            
                NavigationGroup::make()
                    ->collapsed()
                    ->label(__('مدیریت اقامتگاه ها')),
            
                NavigationGroup::make()
                    ->collapsed()
                    ->label(__('اطلاعات پایه')),
            
                NavigationGroup::make()
                    ->collapsed()
                    ->label(__('بومیگرام')),
            
                NavigationGroup::make()
                    ->collapsed()
                    ->label(__('پشتیبانی سایت')),
            
                NavigationGroup::make()
                    ->collapsed()
                    ->label(__('مدیریت اقساط')),
            
                NavigationGroup::make()
                    ->collapsed()
                    ->label(__('تراکنش ها')),
            
                NavigationGroup::make()
                    ->collapsed()
                    ->label(__('مدیریت تورها')),
            
                NavigationGroup::make()
                    ->collapsed()
                    ->label(__('رزرواسیون')),
            
                NavigationGroup::make()
                    ->collapsed()
                    ->label(__('بلاگ')),
            ])

            ->brandLogo(self::getBrandLogo())
            ->favicon(self::getFavicon())
            ->brandLogoHeight('4rem')
            ->viteTheme('resources/css/filament/admin/theme.css')
            ->navigationItems(self::navigation())

            ->unsavedChangesAlerts();
    }

    public static function navigation(): array
    {
        return [
            // NavigationItem::make('organization')
            //     ->label(__('Organizational specification'))
            //     ->url(fn(): string => EditOrganization::getUrl(['record' => Organization::query()->first()->id]))
            //     ->visible(fn() => auth()->user()->can('update_organization::organization'))
            //     ->group(__('Organizational information')),

            // ...$questionnaires
        ];
    }

    public static function getBrandLogo(): string
    {
        if ($brandLogo = setting('site_logo')) {
            return asset('storage/' . $brandLogo);
        }

        return Vite::asset('resources/assets/images/logo.png');
    }

    public static function getFavicon(): string
    {
        if ($favicon = setting('site_favicon')) {
            return asset('storage/' . $favicon);
        }

        return Vite::asset('resources/assets/images/logo.png');
    }

    public static function color(): array
    {
        return [
            'primary' => '#159d9b' ?? setting('theme_color') ?? Color::Blue,
            'danger'  => '#DC2626',
        ];
    }

    public static function configureEaseFooterPlugin()
    {
        return EasyFooterPlugin::make()
            ->withBorder()
            ->withSentence(new HtmlString('<img src="' . asset('storage/images/site_logo1.png') . '" width="50"> ' . setting('copyright')))
            ->withLinks([
                ['title' => 'صفحه اصلی', 'url' => 'https://boomiro.com/'],
                ['title' => 'تماس با ما', 'url' => 'https://boomiro.com/about_us'],
                ['title' => 'اقامتگاه', 'url' => 'https://boomiro.com/accommodations'],
            ]);
    }
    public function boot(): void
    {
        // Add the opening div after body start
        FilamentView::registerRenderHook(
            'panels::body.start',
            fn(): string => '<div class="main-container" style="direction: rtl !important; overflow-y: auto; height: 100vh;">'
        );

        // Close the div before body end
        FilamentView::registerRenderHook(
            'panels::body.end',
            fn(): string => '</div>'
        );

        // Add your custom styles
      FilamentView::registerRenderHook(
            'panels::head.end',
            fn(): string => Blade::render('<style>
            .fi-body {
                direction: ltr;
                overflow-y: auto;
            }
            .fi-sidebar-nav-groups {
                direction: rtl !important;
            }
            .fi-sidebar-group{
            background-color: #ffffff;  
                margin-top: -20px;
            }
            .fi-sidebar-nav {
                direction: ltr;
                box-shadow: -5px 0 5px -5px #5bc6b8;
                margin-left: 20px;
                padding:0px 10px;
            }
            .fi-layout {
                height: auto;
            }
            body::-webkit-scrollbar {
                display: none;
            }

                .fi-sidebar .fi-input-wrp{
                    display: none;
                }
                
            .fi-global-search-field{
                display: none;
            }
                
            </style>')
        );
        FilamentView::registerRenderHook(
            'panels::body.end',
            fn(): string => '
            <script>
                function scrollToActiveMenuItem() {
                    const sidebarNav = document.querySelector(".fi-sidebar-nav");
                    const activeItem = document.querySelector(".fi-sidebar-item.fi-active.fi-sidebar-item-has-url");
                    
                    console.log("Elements found:", {
                        sidebarNav: !!sidebarNav,
                        activeItem: !!activeItem
                    });
                    
                    if (sidebarNav && activeItem) {
                        console.log("Scrolling to active menu item");
                        
                        // Get the position of the active item relative to the sidebar nav
                        const navRect = sidebarNav.getBoundingClientRect();
                        const itemRect = activeItem.getBoundingClientRect();
                        
                        // Calculate the scroll position to center the active item
                        const navCenter = navRect.height / 2;
                        const itemTop = itemRect.top - navRect.top + sidebarNav.scrollTop;
                        const itemHeight = itemRect.height;
                        
                        // Scroll to position the item in the center of the visible area
                        const targetScroll = itemTop - navCenter + (itemHeight / 2);
                        
                        sidebarNav.scrollTop = Math.max(0, targetScroll);
                    }
                }
                
                // Run on page load
                function initScrollToActive() {
                    // Try immediately
                    scrollToActiveMenuItem();
                    
                    // Try again after a short delay in case elements are still loading
                    setTimeout(scrollToActiveMenuItem, 200);
                    setTimeout(scrollToActiveMenuItem, 500);
                }
                
                // Initialize
                if (document.readyState === "loading") {
                    document.addEventListener("DOMContentLoaded", initScrollToActive);
                } else {
                    initScrollToActive();
                }
                
                // For Livewire navigation
                document.addEventListener("livewire:navigated", function() {
                    setTimeout(initScrollToActive, 100);
                });
                
                // Also run when sidebar content changes
                const observer = new MutationObserver(function(mutations) {
                    mutations.forEach(function(mutation) {
                        if (mutation.type === "childList" || mutation.type === "attributes") {
                            const activeItem = document.querySelector(".fi-sidebar-item.fi-active.fi-sidebar-item-has-url");
                            if (activeItem) {
                                setTimeout(scrollToActiveMenuItem, 100);
                            }
                        }
                    });
                });
                
                // Start observing
                const sidebar = document.querySelector(".fi-sidebar");
                if (sidebar) {
                    observer.observe(sidebar, {
                        childList: true,
                        subtree: true,
                        attributes: true,
                        attributeFilter: ["class"]
                    });
                }
            </script>'
        );
    }
}
