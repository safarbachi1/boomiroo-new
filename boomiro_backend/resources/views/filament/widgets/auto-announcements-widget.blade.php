<x-filament-widgets::widget>
    <x-filament::section heading="اعلامیه‌های خودکار">
        <div class="space-y-4">
            <div class="flex flex-wrap gap-3">
                <x-filament::button
                    size="sm"
                    :color="$autoAccommodationEnabled ? 'success' : 'gray'"
                    wire:click="toggleAccommodationAnnouncements"
                >
                    اعلان اقامتگاه: {{ $autoAccommodationEnabled ? 'فعال' : 'غیرفعال' }}
                </x-filament::button>

                <x-filament::button
                    size="sm"
                    :color="$autoTourEnabled ? 'success' : 'gray'"
                    wire:click="toggleTourAnnouncements"
                >
                    اعلان تور: {{ $autoTourEnabled ? 'فعال' : 'غیرفعال' }}
                </x-filament::button>
            </div>

            @if ($this->announcements->isEmpty())
                <p class="text-sm text-gray-500 dark:text-gray-400">
                    هنوز اعلان خودکاری ثبت نشده است.
                </p>
            @else
                <div class="divide-y divide-gray-200 dark:divide-gray-700 rounded-lg border border-gray-200 dark:border-gray-700">
                    @foreach ($this->announcements as $announcement)
                        <div class="flex items-start justify-between gap-4 p-3">
                            <div>
                                <p class="text-sm font-medium text-gray-900 dark:text-gray-100">
                                    {{ $announcement->title }}
                                </p>
                                @if ($announcement->message)
                                    <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                        {{ $announcement->message }}
                                    </p>
                                @endif
                            </div>
                            <span class="shrink-0 rounded-full px-2 py-1 text-xs font-medium {{ $announcement->is_active ? 'bg-success-100 text-success-700' : 'bg-gray-100 text-gray-600' }}">
                                {{ $announcement->is_active ? 'فعال' : 'غیرفعال' }}
                            </span>
                        </div>
                    @endforeach
                </div>
            @endif
        </div>
    </x-filament::section>
</x-filament-widgets::widget>
