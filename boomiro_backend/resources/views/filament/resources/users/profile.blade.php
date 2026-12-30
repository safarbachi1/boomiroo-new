
<x-filament-panels::page>
    <div class="max-w-7xl mx-auto space-y-6">
        
        <!-- کارت اطلاعات اصلی کاربر -->
        <div class="bg-white dark:bg-gray-800 shadow-xl rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
            <!-- هدر با گرادینت -->
            <div class="bg-gradient-to-r from-teal-500 to-blue-600 px-6 py-8">
                <div class="flex items-center space-x-6 rtl:space-x-reverse">
                    <!-- آواتار -->
                    <div class="relative">
                        <img src="{{ $record->avatar_url ?? asset('images/admin-avatar.png') }}" alt="Avatar"
                        class="w-24 h-24 rounded-full border-4 border-white shadow-lg"
                             alt="آواتار {{ $record->name }}">
                        
                        <!-- نشان آنلاین -->
                        @if($record->last_login && $record->last_login->gt(now()->subMinutes(15)))
                            <div class="absolute bottom-2 right-2 w-4 h-4 bg-green-400 border-2 border-white rounded-full"></div>
                        @endif
                    </div>
                    
                    <!-- اطلاعات کاربر -->
                    <div class="flex-1 text-white">
                        <h1 class="text-3xl font-bold mb-2">{{ $record->name }}</h1>
                        <div class="space-y-2">
                            <div class="flex items-center space-x-3 rtl:space-x-reverse">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207"/>
                                </svg>
                                <span class="text-blue-100">{{ $record->email }}</span>
                            </div>
                            
                            @if($record->mobile)
                            <div class="flex items-center space-x-3 rtl:space-x-reverse">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"/>
                                </svg>
                                <span class="text-blue-100">{{ $record->mobile }}</span>
                            </div>
                            @endif
                            
                            <div class="flex items-center space-x-3 rtl:space-x-reverse">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                                </svg>
                                <div class="flex flex-wrap gap-2">
                                    @foreach($roles as $role)
                                        <span class="px-3 py-1 bg-white/20 backdrop-blur-sm text-white rounded-full text-sm font-medium">
                                            {{ $role->name }}
                                        </span>
                                    @endforeach
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- آمار سریع -->
            <div class="px-6 py-4 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div class="text-center">
                        <div class="text-2xl font-bold text-teal-600 dark:text-teal-400">{{ $stats['account_age'] }}</div>
                        <div class="text-sm text-gray-500 dark:text-gray-400">روز عضویت</div>
                    </div>
                    <div class="text-center">
                        <div class="text-2xl font-bold text-blue-600 dark:text-blue-400">{{ $stats['total_logins'] }}</div>
                        <div class="text-sm text-gray-500 dark:text-gray-400">تعداد ورود</div>
                    </div>
                    <div class="text-center">
                        <div class="text-2xl font-bold text-purple-600 dark:text-purple-400">{{ $stats['created_chats'] }}</div>
                        <div class="text-sm text-gray-500 dark:text-gray-400">گفتگو ایجاد شده</div>
                    </div>
                    <div class="text-center">
                        <div class="text-2xl font-bold text-green-600 dark:text-green-400">
                            {{ $record->status ? 'فعال' : 'غیرفعال' }}
                        </div>
                        <div class="text-sm text-gray-500 dark:text-gray-400">وضعیت حساب</div>
                    </div>
                </div>
            </div>
        </div>

        <!-- تب‌ها -->
        <div x-data="{ activeTab: 'overview' }" class="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
            <!-- هدر تب‌ها -->
            <div class="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                <nav class="flex" aria-label="Tabs">
                    <button @click="activeTab = 'overview'" 
                            :class="{ 'border-teal-500 text-teal-600 bg-white dark:bg-gray-800 dark:text-teal-400': activeTab === 'overview', 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400': activeTab !== 'overview' }"
                            class="group inline-flex items-center py-4 px-6 border-b-2 font-medium text-sm transition-all duration-200">
                        <svg class="w-5 h-5 ml-2 rtl:ml-0 rtl:mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
                        </svg>
                        کلی
                    </button>
                    
                    <button @click="activeTab = 'permissions'" 
                            :class="{ 'border-teal-500 text-teal-600 bg-white dark:bg-gray-800 dark:text-teal-400': activeTab === 'permissions', 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400': activeTab !== 'permissions' }"
                            class="group inline-flex items-center py-4 px-6 border-b-2 font-medium text-sm transition-all duration-200">
                        <svg class="w-5 h-5 ml-2 rtl:ml-0 rtl:mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
                        </svg>
                        دسترسی‌ها
                        <span class="bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-300 mr-2 rtl:mr-0 rtl:ml-2 py-0.5 px-2.5 rounded-full text-xs font-medium">
                            {{ $permissions->count() }}
                        </span>
                    </button>
                    
                    <button @click="activeTab = 'organization'" 
                            :class="{ 'border-teal-500 text-teal-600 bg-white dark:bg-gray-800 dark:text-teal-400': activeTab === 'organization', 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400': activeTab !== 'organization' }"
                            class="group inline-flex items-center py-4 px-6 border-b-2 font-medium text-sm transition-all duration-200">
                        <svg class="w-5 h-5 ml-2 rtl:ml-0 rtl:mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
                        </svg>
                        ساختار سازمانی
                        <span class="bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-300 mr-2 rtl:mr-0 rtl:ml-2 py-0.5 px-2.5 rounded-full text-xs font-medium">
                            {{ $organizationStructure['structures'] ? count($organizationStructure['structures']) : 0 }}
                        </span>
                    </button>

                    <button @click="activeTab = 'coverage'" 
                            :class="{ 'border-teal-500 text-teal-600 bg-white dark:bg-gray-800 dark:text-teal-400': activeTab === 'coverage', 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400': activeTab !== 'coverage' }"
                            class="group inline-flex items-center py-4 px-6 border-b-2 font-medium text-sm transition-all duration-200">
                        <svg class="w-5 h-5 ml-2 rtl:ml-0 rtl:mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                        </svg>
                        پوشش جغرافیایی
                        <span class="bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-300 mr-2 rtl:mr-0 rtl:ml-2 py-0.5 px-2.5 rounded-full text-xs font-medium">
                            {{ $geographicalCoverage['provinces'] ? count($geographicalCoverage['provinces']) : 0 }}
                        </span>
                    </button>
                    <button @click="activeTab = 'activity'" 
                            :class="{ 'border-teal-500 text-teal-600 bg-white dark:bg-gray-800 dark:text-teal-400': activeTab === 'activity', 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400': activeTab !== 'activity' }"
                            class="group inline-flex items-center py-4 px-6 border-b-2 font-medium text-sm transition-all duration-200">
                            <svg class="w-5 h-5 ml-2 rtl:ml-0 rtl:mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                            </svg>
                        فعالیت‌ها

                    </button>
                    <button @click="activeTab = 'security'" 
                            :class="{ 'border-teal-500 text-teal-600 bg-white dark:bg-gray-800 dark:text-teal-400': activeTab === 'security', 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400': activeTab !== 'security' }"
                            class="group inline-flex items-center py-4 px-6 border-b-2 font-medium text-sm transition-all duration-200">
                        <svg class="w-5 h-5 ml-2 rtl:ml-0 rtl:mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                        </svg>
                        امنیت
                    </button>
                </nav>
            </div>

            <!-- محتوای تب‌ها -->
            <div class="p-6">
                <!-- تب کلی -->
                <div x-show="activeTab === 'overview'" x-transition:enter="transition ease-out duration-200" x-transition:enter-start="opacity-0" x-transition:enter-end="opacity-100">
                    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <!-- اطلاعات شخصی -->
                        <div class="space-y-4">
                            <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">اطلاعات شخصی</h3>
                            <div class="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 space-y-3">
                                <div class="flex justify-between">
                                    <span class="text-gray-500 dark:text-gray-400">نام کامل:</span>
                                    <span class="font-medium text-gray-900 dark:text-gray-100">{{ $record->name }}</span>
                                </div>
                                <div class="flex justify-between">
                                    <span class="text-gray-500 dark:text-gray-400">ایمیل:</span>
                                    <span class="font-medium text-gray-900 dark:text-gray-100">{{ $record->email }}</span>
                                </div>
                                @if($record->mobile)
                                <div class="flex justify-between">
                                    <span class="text-gray-500 dark:text-gray-400">شماره موبایل:</span>
                                    <span class="font-medium text-gray-900 dark:text-gray-100">{{ $record->mobile }}</span>
                                </div>
                                @endif
                                <div class="flex justify-between">
                                    <span class="text-gray-500 dark:text-gray-400">تاریخ عضویت:</span>
                                    <span class="font-medium text-gray-900 dark:text-gray-100">{{ $formatShamsi($record->created_at) }}</span>
                                </div>
                                <div class="flex justify-between">
                                    <span class="text-gray-500 dark:text-gray-400">آخرین ورود:</span>
                                    <span class="font-medium text-gray-900 dark:text-gray-100">
                                        {{ $record->last_login ? $formatShamsi($record->last_login) : 'هرگز' }}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <!-- آخرین گفتگوها -->
                        <div class="space-y-4">
                            <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">آخرین گفتگوها</h3>
                            @if($chats->count() > 0)
                                <div class="space-y-3">
                                    @foreach($chats->take(5) as $chat)
                                        <div class="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors duration-200 flex justify-between items-start">
                                            <div>
                                                <h4 class="font-medium text-gray-900 dark:text-gray-100">
                                                    گفتگو #{{ $chat->id }}
                                                </h4>
                                                <p class="text-sm text-gray-500 dark:text-gray-400">
                                                    موضوع: {{ match($chat->topic) {
                                                        'reservation_status' => 'بررسی وضعیت رزرو',
                                                        'financial' => 'مالی',
                                                        'bug_report' => 'گزارش خطا',
                                                        'data_correction' => 'اصلاح اطلاعات',
                                                        'other' => 'سایر موارد',
                                                        default => $chat->topic
                                                    } }}
                                                </p>
                                            </div>
                                            <div class="flex flex-col items-end gap-2">
                                                <span class="text-xs text-gray-400 dark:text-gray-500">
                                                    {{ $formatShamsi($chat->created_at) }}
                                                </span>
                                                <a href="{{ \App\Filament\Resources\ChatResource::getUrl('view', ['record' => $chat]) }}" target="blank"
                                                class="inline-flex items-center px-3 py-1 text-xs font-medium text-white bg-teal-600 hover:bg-teal-700 rounded transition-colors duration-200">
                                                    مشاهده گفتگو
                                                </a>
                                            </div>
                                        </div>
                                    @endforeach

                                </div>
                            @else
                                <div class="text-center py-8">
                                    <svg class="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
                                    </svg>
                                    <p class="text-gray-500 dark:text-gray-400">هیچ گفتگویی وجود ندارد</p>
                                </div>
                            @endif
                        </div>
                    </div>
                </div>

                <!-- تب دسترسی‌ها -->
                <div x-show="activeTab === 'permissions'" x-transition:enter="transition ease-out duration-200" x-transition:enter-start="opacity-0" x-transition:enter-end="opacity-100">
                    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <!-- نقش‌ها -->
                        <div>
                            <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">نقش‌ها</h3>
                            <div class="space-y-3">
                                @foreach($roles as $role)
                                    <div class="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
                                        <div class="flex items-center justify-between">
                                            <div>
                                                <h4 class="font-medium text-blue-900 dark:text-blue-100">{{ $role->name }}</h4>
                                                <p class="text-sm text-blue-700 dark:text-blue-300">
                                                    {{ $role->permissions->count() }} مجوز
                                                </p>
                                            </div>
                                            <span class="bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-200 px-3 py-1 rounded-full text-sm">
                                                فعال
                                            </span>
                                        </div>
                                    </div>
                                @endforeach
                            </div>
                        </div>

                        <!-- مجوزها -->
                        <div>
                            <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">مجوزهای مستقیم</h3>
                            @if($permissions->count() > 0)
                                <div class="grid grid-cols-1 gap-2 max-h-64 overflow-y-auto">
                                    @foreach($permissions as $permission)
                                        <div class="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 rounded-lg px-3 py-2">
                                            <span class="text-green-800 dark:text-green-200 text-sm">
                                                {{ $permission->name }}
                                            </span>
                                        </div>
                                    @endforeach
                                </div>
                            @else
                                <p class="text-gray-500 dark:text-gray-400">مجوز مستقیمی تعریف نشده است</p>
                            @endif
                        </div>
                    </div>
                </div>

                <!-- تب فعالیت‌ها -->
                <div x-show="activeTab === 'activity'" x-transition:enter="transition ease-out duration-200" x-transition:enter-start="opacity-0" x-transition:enter-end="opacity-100">
                    <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">آخرین فعالیت‌ها</h3>
                    <!-- اینجا می‌توانید جدول فعالیت‌ها را قرار دهید -->
                    <div class="text-center py-8">
                        <svg class="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                        </svg>
                        <p class="text-gray-500 dark:text-gray-400">سیستم ردیابی فعالیت در حال توسعه است</p>
                    </div>
                </div>

                <!-- تب امنیت -->
                <div x-show="activeTab === 'security'" x-transition:enter="transition ease-out duration-200" x-transition:enter-start="opacity-0" x-transition:enter-end="opacity-100">
                    <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">تنظیمات امنیتی</h3>
                    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <!-- وضعیت امنیتی -->
                        <div class="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                            <h4 class="font-medium text-gray-900 dark:text-gray-100 mb-3">وضعیت امنیتی</h4>
                            <div class="space-y-3">
                                <div class="flex justify-between items-center">
                                    <span class="text-gray-600 dark:text-gray-400">احراز هویت دو مرحله‌ای</span>
                                    <span class="px-2 py-1 bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-200 text-xs rounded-full">
                                        غیرفعال
                                    </span>
                                </div>
                                <div class="flex justify-between items-center">
                                    <span class="text-gray-600 dark:text-gray-400">آخرین تغییر پسورد</span>
                                    <span class="text-sm text-gray-900 dark:text-gray-100">
                                        {{ $record->password_changed_at ? $formatShamsiDate($record->password_changed_at) : 'نامشخص' }}
                                    </span>
                                </div>
                                <div class="flex justify-between items-center">
                                    <span class="text-gray-600 dark:text-gray-400">تلاش‌های ناموفق ورود</span>
                                    <span class="text-sm text-gray-900 dark:text-gray-100">0</span>
                                </div>
                                <div class="flex justify-between items-center">
                                    <span class="text-gray-600 dark:text-gray-400">جلسات فعال</span>
                                    <span class="text-sm text-gray-900 dark:text-gray-100">1</span>
                                </div>
                            </div>
                        </div>

                        <!-- آخرین IP ها -->
                        <div class="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                            <h4 class="font-medium text-gray-900 dark:text-gray-100 mb-3">آخرین آدرس‌های IP</h4>
                            <div class="space-y-2">
                                @if($record->ip)
                                    <div class="flex justify-between items-center">
                                        <span class="text-gray-600 dark:text-gray-400">IP فعلی</span>
                                        <span class="text-sm font-mono text-gray-900 dark:text-gray-100">{{ $record->ip }}</span>
                                    </div>
                                @endif
                                <div class="flex justify-between items-center">
                                    <span class="text-gray-600 dark:text-gray-400">آخرین ورود</span>
                                    <span class="text-sm font-mono text-gray-900 dark:text-gray-100">192.168.1.100</span>
                                </div>
                                <div class="flex justify-between items-center">
                                    <span class="text-gray-600 dark:text-gray-400">قبل از آن</span>
                                    <span class="text-sm font-mono text-gray-900 dark:text-gray-100">192.168.1.101</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- اقدامات امنیتی -->
                    @if($canEdit)
                    <div class="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                        <h4 class="font-medium text-gray-900 dark:text-gray-100 mb-4">اقدامات امنیتی</h4>
                        <div class="flex flex-wrap gap-3">
                            <button type="button" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors duration-200">
                                تغییر رمز عبور
                            </button>
                            <button type="button" class="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm rounded-lg transition-colors duration-200">
                                فعال‌سازی 2FA
                            </button>
                            <button type="button" class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm rounded-lg transition-colors duration-200">
                                خروج از همه جلسات
                            </button>
                        </div>
                    </div>
                    @endif
                </div>
            </div>
        </div>

        <!-- کارت‌های اضافی -->
        @if(($accommodationsTotal ?? $accommodations->total()) > 0 || $tours->count() > 0)
<div class="space-y-6">
    <!-- اقامتگاه‌ها -->
    @if(($accommodationsTotal ?? $accommodations->total()) > 0)
    <div class="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div class="bg-gradient-to-r from-teal-500 to-teal-600 px-6 py-4">
            <div class="flex items-center justify-between">
                <div class="flex items-center space-x-3 rtl:space-x-reverse">
                    <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
                    </svg>
                    <h3 class="text-lg font-semibold text-white">اقامتگاه‌های تحت مدیریت</h3>
                </div>
                <span class="bg-white/20 backdrop-blur-sm text-white px-3 py-1 rounded-full text-sm font-medium">
                    {{ $accommodationsTotal ?? $accommodations->total() }} مورد
                </span>
            </div>
        </div>
        
        <div class="p-6">
            <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                @foreach($accommodations as $accommodation)
                    <div class="group bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300 hover:border-teal-300 dark:hover:border-teal-600">
                        <!-- تصویر اقامتگاه -->
                        <div class="relative h-32 bg-gradient-to-br from-teal-400 to-blue-500 flex items-center justify-center">
                            @if($accommodation->main_images)
                                <img src="{{ asset('storage/' . $accommodation->main_images) }}" 
                                     class="w-full h-full object-cover" 
                                     alt="{{ $accommodation->name }}">
                            @else
                                <svg class="w-12 h-12 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
                                </svg>
                            @endif
                            
                            <!-- نوع اقامتگاه -->
                            <div class="absolute top-2 left-2 rtl:left-auto rtl:right-2">
                                <span class="bg-black/50 backdrop-blur-sm text-white px-2 py-1 rounded-md text-xs">
                                    {{ \App\Enums\AccommodationEnums::TYPE[$accommodation->type] ?? 'اقامتگاه' }}
                                </span>
                                
                            </div>
                            
                            <!-- امتیاز -->
                            @if($accommodation->averageRating() > 0)
                            <div class="absolute top-2 right-2 rtl:right-auto rtl:left-2">
                                <div class="bg-yellow-500 text-white px-2 py-1 rounded-md text-xs font-medium flex items-center">
                                    <svg class="w-3 h-3 ml-1 rtl:ml-0 rtl:mr-1" fill="currentColor" viewBox="0 0 20 20">
                                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                                    </svg>
                                    {{ number_format($accommodation->averageRating(), 1) }}
                                </div>
                            </div>
                            @endif
                        </div>
                        
                        <!-- محتوای کارت -->
                        <div class="p-4">
                            <div class="flex items-start justify-between mb-2">
                                <h4 class="font-semibold text-gray-900 dark:text-gray-100 text-sm line-clamp-2 flex-1 ml-2 rtl:ml-0 rtl:mr-2">
                                    {{ $accommodation->name }}
                                </h4>
                                <span class="flex-shrink-0 text-xs px-2 py-1 rounded-full {{ $accommodation->requires_approval ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-300' : 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-300' }}">
                                    {{ $accommodation->requires_approval ? 'نیاز به تایید' : 'فوری' }}
                                </span>
                            </div>
                            
                            <!-- آدرس -->
                            @if($accommodation->address)
                            <div class="flex items-center text-gray-600 dark:text-gray-400 mb-2">
                                <svg class="w-3 h-3 ml-1 rtl:ml-0 rtl:mr-1 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                                </svg>
                                <span class="text-xs line-clamp-1">{{ Str::limit($accommodation->address, 35) }}</span>
                            </div>
                            @endif
                            
                            <!-- ظرفیت و مساحت -->
                            <div class="grid grid-cols-2 gap-2 mb-3">
                                @if($accommodation->standard_capacity)
                                <div class="flex items-center text-gray-600 dark:text-gray-400">
                                    <svg class="w-3 h-3 ml-1 rtl:ml-0 rtl:mr-1 text-teal-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/>
                                    </svg>
                                    <span class="text-xs">{{ $accommodation->standard_capacity }} نفر</span>
                                </div>
                                @endif
                                
                                @if($accommodation->area)
                                <div class="flex items-center text-gray-600 dark:text-gray-400">
                                    <svg class="w-3 h-3 ml-1 rtl:ml-0 rtl:mr-1 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"/>
                                    </svg>
                                    <span class="text-xs">{{ $accommodation->area }} متر</span>
                                </div>
                                @endif
                            </div>
                            
                            <!-- موقعیت جغرافیایی -->
                            <div class="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-3">
                                <span>{{ $accommodation->province->name ?? 'نامشخص' }}</span>
                                <span>{{ $accommodation->city->name ?? 'نامشخص' }}</span>
                            </div>
                            
                            <!-- دکمه‌ها -->
                            <div class="flex items-center justify-between pt-3 border-t border-gray-200 dark:border-gray-600">
                                <div class="text-xs text-gray-500 dark:text-gray-400">
                                    {{ $formatShamsiDate($accommodation->created_at) }}
                                </div>
                                <div class="flex space-x-2 rtl:space-x-reverse">
                                    <!-- دکمه مشاهده -->
                                    <a href="{{ 'http://boomiro.com/accommodations/' . $accommodation->id }}" target="_blank"
                                       class="inline-flex items-center px-3 py-1 text-xs font-medium text-white bg-teal-600 hover:bg-teal-700 rounded transition-colors duration-200">
                                        مشاهده
                                    </a>
                            
                                    <!-- دکمه ویرایش (Filament internal) -->
                                    @if($canEdit)
                                        <a href="{{ \App\Filament\Resources\AccommodationResource::getUrl('edit', ['record' => $accommodation]) }}" target="_blank"
                                           class="inline-flex items-center text-teal-600 dark:text-teal-400 hover:text-teal-800 dark:hover:text-teal-300 text-xs font-medium transition-colors duration-200">
                                            <svg class="w-3 h-3 ml-1 rtl:ml-0 rtl:mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                                            </svg>
                                            ویرایش
                                        </a>
                                    @endif
                                </div>
                            </div>
                            
                        </div>
                    </div>
                @endforeach
            </div>
            
            @if($accommodations->hasPages())
            <div class="mt-4">
                {{ $accommodations->links() }}
            </div>
            @endif

            @if(($accommodationsTotal ?? $accommodations->total()) > $accommodations->count())
            <div class="mt-4 text-center">
                <a href="{{ $accommodationIndexUrl ?? \App\Filament\Resources\AccommodationResource::getUrl('index') }}" target="_blank"
                   class="inline-flex items-center text-teal-600 dark:text-teal-400 hover:text-teal-800 dark:hover:text-teal-300 text-sm font-medium transition-colors duration-200">
                    مشاهده همه اقامتگاه‌ها ({{ $accommodationsTotal ?? $accommodations->total() }})
                </a>
            </div>
            @endif
        </div>
    </div>
    @endif

    <!-- تورها -->
    @if($tours->count() > 0)
    <div class="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div class="bg-gradient-to-r from-blue-500 to-purple-600 px-6 py-4">
            <div class="flex items-center justify-between">
                <div class="flex items-center space-x-3 rtl:space-x-reverse">
                    <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                    </svg>
                    <h3 class="text-lg font-semibold text-white">تورهای تحت مدیریت</h3>
                </div>
                <span class="bg-white/20 backdrop-blur-sm text-white px-3 py-1 rounded-full text-sm font-medium">
                    {{ $tours->count() }} مورد
                </span>
            </div>
        </div>
        
        <div class="p-6">
            <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                @foreach($tours->take(12) as $tour)
                    <div class="group bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300 hover:border-blue-300 dark:hover:border-blue-600">
                        <!-- تصویر تور -->
                        <div class="relative h-32 bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center">
                            @if($tour->main_images)
                                <img src="{{ asset('storage/' . (is_array($tour->main_images) ? ($tour->main_images[0] ?? '') : $tour->main_images)) }}" 
                                     class="w-full h-full object-cover" 
                                     alt="{{ $tour->title }}">
                            @else
                                <svg class="w-12 h-12 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                                </svg>
                            @endif
                            
                            <!-- نوع سفر -->
                            <div class="absolute top-2 left-2 rtl:left-auto rtl:right-2">
                                <span class="bg-black/50 backdrop-blur-sm text-white px-2 py-1 rounded-md text-xs">
                                    {{ $tour->trip_type === 'domestic' ? 'داخلی' : ($tour->trip_type === 'international' ? 'خارجی' : 'تور') }}
                                </span>
                            </div>
                            
                            <!-- ویژه -->
                            @if($tour->is_featured)
                            <div class="absolute top-2 right-2 rtl:right-auto rtl:left-2">
                                <div class="bg-red-500 text-white px-2 py-1 rounded-md text-xs font-medium">
                                    ویژه
                                </div>
                            </div>
                            @endif
                        </div>
                        
                        <!-- محتوای کارت -->
                        <div class="p-4">
                            <div class="flex items-start justify-between mb-2">
                                <h4 class="font-semibold text-gray-900 dark:text-gray-100 text-sm line-clamp-2 flex-1 ml-2 rtl:ml-0 rtl:mr-2">
                                    {{ $tour->title }}
                                </h4>
                                <span class="flex-shrink-0 text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300">
                                    {{ $tour->status ?? 'فعال' }}
                                </span>
                            </div>
                            
                            <!-- توضیحات -->
                            @if($tour->description)
                            <p class="text-xs text-gray-600 dark:text-gray-400 mb-2 line-clamp-2">
                                {{ Str::limit($tour->description, 60) }}
                            </p>
                            @endif
                            
                            <!-- مدت زمان و قیمت -->
                            <div class="grid grid-cols-2 gap-2 mb-3">
                                @if($tour->duration_days)
                                <div class="flex items-center text-gray-600 dark:text-gray-400">
                                    <svg class="w-3 h-3 ml-1 rtl:ml-0 rtl:mr-1 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                                    </svg>
                                    <span class="text-xs">{{ $tour->duration_days }} روز</span>
                                </div>
                                @endif
                                
                                @if($tour->base_price)
                                <div class="flex items-center text-gray-600 dark:text-gray-400">
                                    <svg class="w-3 h-3 ml-1 rtl:ml-0 rtl:mr-1 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"/>
                                    </svg>
                                    <span class="text-xs">{{ number_format($tour->base_price) }} تومان</span>
                                </div>
                                @endif
                            </div>
                            
                            <!-- مقصد و مبدا -->
                            <div class="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-3">
                                <span>{{ $tour->origin_city->name ?? 'نامشخص' }}</span>
                                <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/>
                                </svg>
                                <span>{{ is_array($tour->destination_city_id) ? count($tour->destination_city_id) . ' مقصد' : 'نامشخص' }}</span>
                            </div>
                            
                            <!-- تاریخ حرکت -->
                            @if($tour->departure_at)
                            <div class="flex items-center text-xs text-gray-500 dark:text-gray-400 mb-3">
                                <svg class="w-3 h-3 ml-1 rtl:ml-0 rtl:mr-1 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                                </svg>
                                <span>حرکت: {{ $formatShamsiDate($tour->departure_at) }}</span>
                            </div>
                            @endif
                            
                            <!-- دکمه‌ها -->
                            <div class="flex items-center justify-between pt-3 border-t border-gray-200 dark:border-gray-600">
                                <div class="text-xs text-gray-500 dark:text-gray-400">
                                    {{ $formatShamsiDate($tour->created_at) }}
                                </div>
                                <div class="flex space-x-2 rtl:space-x-reverse">
                                    <a href="{{ \App\Filament\Resources\TourResource::getUrl('edit', ['record' => $tour]) }}" target="_blank"
                                       class="inline-flex items-center text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 text-xs font-medium transition-colors duration-200">
                                        مشاهده
                                    </a>
                                    @if($canEdit)
                                    <a href="{{ \App\Filament\Resources\TourResource::getUrl('edit', ['record' => $tour]) }}" target="_blank"
                                       class="inline-flex items-center text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-300 text-xs font-medium transition-colors duration-200">
                                        ویرایش
                                    </a>
                                    @endif
                                </div>
                            </div>
                        </div>
                    </div>
                @endforeach
            </div>
            
            @if($tours->count() > 6)
            <div class="mt-4 text-center">
                <a href="{{ \App\Filament\Resources\TourResource::getUrl('index') }}" target="_blank"
                   class="inline-flex items-center text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 text-sm font-medium transition-colors duration-200">
                    مشاهده همه تورها ({{ $tours->count() }})
                </a>
            </div>
            @endif
        </div>
    </div>
    @endif
</div>
@endif


    </div>

    <style>
        /* اسکرول بار سفارشی */
        .overflow-y-auto::-webkit-scrollbar {
            width: 6px;
        }

        .overflow-y-auto::-webkit-scrollbar-track {
            background: #f1f5f9;
            border-radius: 3px;
        }

        .overflow-y-auto::-webkit-scrollbar-thumb {
            background: #14b8a6;
            border-radius: 3px;
        }

        .overflow-y-auto::-webkit-scrollbar-thumb:hover {
            background: #0f766e;
        }

        /* Dark mode scrollbar */
        .dark .overflow-y-auto::-webkit-scrollbar-track {
            background: #374151;
        }

        .dark .overflow-y-auto::-webkit-scrollbar-thumb {
            background: #14b8a6;
        }

        /* انیمیشن‌های ملایم */
        .transition-all {
            transition-property: all;
            transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
            transition-duration: 200ms;
        }

        /* بهبود کلیک button ها */
        button:active {
            transform: scale(0.98);
        }

        /* گرادینت پس‌زمینه */
        .bg-gradient-to-r {
            background-image: linear-gradient(to right, var(--tw-gradient-stops));
        }

        /* ریسپانسیو برای موبایل */
        @media (max-width: 640px) {
            .grid-cols-2 {
                grid-template-columns: repeat(1, minmax(0, 1fr));
            }
            
            .md\:grid-cols-4 {
                grid-template-columns: repeat(2, minmax(0, 1fr));
            }
        }
        .line-clamp-1 {
        display: -webkit-box;
        -webkit-line-clamp: 1;
        -webkit-box-orient: vertical;
        overflow: hidden;
    }
    
    .line-clamp-2 {
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
    }
    
    /* انیمیشن hover برای کارت‌ها */
    .group:hover {
        transform: translateY(-2px);
    }
    
    /* بهبود responsive */
    @media (max-width: 768px) {
        .grid-cols-1.md\:grid-cols-2.xl\:grid-cols-3 {
            grid-template-columns: repeat(1, minmax(0, 1fr));
        }
    }
    
    @media (min-width: 768px) and (max-width: 1280px) {
        .grid-cols-1.md\:grid-cols-2.xl\:grid-cols-3 {
            grid-template-columns: repeat(2, minmax(0, 1fr));
        }
    }
    </style>
</x-filament-panels::page>
  
    