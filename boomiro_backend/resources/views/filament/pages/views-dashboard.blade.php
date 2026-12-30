<x-filament-panels::page>
    <div class="space-y-10">
        <section
            class="relative overflow-hidden rounded-[36px] border border-primary-200/60 bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 p-8 text-white shadow-2xl"
        >
            <div class="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.12),_transparent_60%)]"></div>
            <div class="absolute -left-20 top-12 h-48 w-48 rounded-full bg-amber-400/40 blur-3xl"></div>
            <div class="absolute -right-16 -bottom-20 h-56 w-56 rounded-full bg-white/20 blur-3xl"></div>

            <div class="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                <div class="space-y-2">
                    <h1 class="text-3xl font-bold leading-tight lg:text-4xl">
                        داشبورد بازدیدها
                    </h1>
                    <p class="text-sm text-white/80 lg:text-base">
                        
                    </p>
                </div>
            </div>
        </section>

        <div class="grid gap-6">
            @livewire(App\Filament\Widgets\ViewsSnapshotStats::class)
        </div>

        <div class="grid gap-6 md:grid-cols-2">
            @livewire(App\Filament\Widgets\ViewsDailyLineChart::class)
            @livewire(App\Filament\Widgets\ViewsBreakdownBarChart::class)
        </div>

        <div class="grid gap-6">
            @livewire(App\Filament\Widgets\ViewsShareDoughnutChart::class)
        </div>

        <div class="grid gap-6 md:grid-cols-2">
            @livewire(App\Filament\Widgets\ViewsTopLists::class)
        </div>
    </div>
</x-filament-panels::page>


