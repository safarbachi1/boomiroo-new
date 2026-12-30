<x-filament-panels::page>
    <div class="max-w-4xl mx-auto">
        <!-- هدر صفحه -->
        <div class="bg-gradient-to-r from-teal-50 to-teal-100 dark:from-teal-900/20 dark:to-teal-800/20 rounded-lg border border-teal-200 dark:border-teal-700 p-6 mb-6">
            <div class="flex items-center space-x-4 rtl:space-x-reverse">
                <div class="flex-shrink-0">
                    <div class="w-12 h-12 bg-teal-500 rounded-lg flex items-center justify-center">
                        <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
                        </svg>
                    </div>
                </div>
                <div>
                    <h1 class="text-xl font-semibold text-teal-800 dark:text-teal-200">ایجاد گفتگوی جدید</h1>
                    <p class="text-sm text-teal-600 dark:text-teal-400 mt-1">گفتگویی جدید با کاربران سیستم آغاز کنید</p>
                </div>
            </div>
        </div>

        <!-- فرم ایجاد گفتگو -->
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            <!-- هدر فرم -->
            <div class="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
                <h2 class="text-lg font-medium text-gray-900 dark:text-gray-100">اطلاعات گفتگو</h2>
                <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">لطفاً اطلاعات مربوط به گفتگوی جدید را تکمیل کنید</p>
            </div>

            <!-- محتوای فرم -->
            <div class="p-6">
                {{ $this->form }}
                
                <!-- دکمه‌های عملیات -->
                <div class="flex flex-col sm:flex-row sm:justify-end sm:space-x-4 rtl:space-x-reverse space-y-3 sm:space-y-0 pt-6 border-t border-gray-200 dark:border-gray-700 mt-6">
                    <!-- دکمه لغو -->
                    <a href="{{ static::getResource()::getUrl('index') }}" 
                       class="inline-flex justify-center items-center px-4 py-2 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 transition-colors duration-200">
                        <svg class="w-4 h-4 ml-2 rtl:ml-0 rtl:mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                        </svg>
                        لغو
                    </a>

                    <!-- دکمه ایجاد -->
                    <button type="submit" 
                    class="inline-flex justify-center items-center px-6 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 transition-all duration-200 hover:shadow-md transform hover:scale-105">
                <svg class="w-4 h-4 ml-2 rtl:ml-0 rtl:mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
                </svg>
                ایجاد گفتگو
            </button>
                </div>
            </div>
        </div>

        <!-- راهنمای استفاده -->
        <div class="mt-6 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
            <div class="flex">
                <div class="flex-shrink-0">
                    <svg class="h-5 w-5 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"/>
                    </svg>
                </div>
                <div class="mr-3 rtl:mr-0 rtl:ml-3">
                    <h3 class="text-sm font-medium text-blue-800 dark:text-blue-200">نکات مهم:</h3>
                    <div class="mt-2 text-sm text-blue-700 dark:text-blue-300">
                        <ul class="list-disc list-inside space-y-1">
                            <li>پس از ایجاد گفتگو، پیام اولیه برای تمام کاربران انتخابی ارسال خواهد شد</li>
                            <li>در صورت انتخاب "ارسال برای همه"، تمام کاربران از نوع انتخابی پیام را دریافت می‌کنند</li>
                            <li>جنسیت فقط برای کاربران مسافر اعمال می‌شود</li>
                            <li>پس از ایجاد، می‌توانید در صفحه مشاهده گفتگو، پیام‌های بیشتری ارسال کنید</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <style>
        /* استایل‌های سفارشی برای فرم */
        .fi-fo-field-wrp {
            margin-bottom: 0 !important;
        }

        /* بهبود ظاهر select ها */
        .fi-select-input {
            border-radius: 0.5rem;
            border-color: #d1d5db;
            transition: all 0.2s ease;
        }

        .fi-select-input:focus {
            border-color: #14b8a6;
            box-shadow: 0 0 0 3px rgba(20, 184, 166, 0.1);
        }

        /* بهبود ظاهر textarea */
        .fi-textarea {
            border-radius: 0.5rem;
            border-color: #d1d5db;
            transition: all 0.2s ease;
        }

        .fi-textarea:focus {
            border-color: #14b8a6;
            box-shadow: 0 0 0 3px rgba(20, 184, 166, 0.1);
        }

        /* انیمیشن برای دکمه ایجاد */
        button[type="submit"]:hover {
            transform: translateY(-1px);
        }

        /* ریسپانسیو */
        @media (max-width: 640px) {
            .grid {
                grid-template-columns: 1fr;
            }
        }
    </style>
</x-filament-panels::page>