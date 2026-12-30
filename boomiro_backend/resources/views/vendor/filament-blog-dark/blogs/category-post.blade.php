<x-blog-layout>
    <section class="relative overflow-hidden rounded-[44px] border border-white/10 bg-slate-900/50 shadow-[0_30px_80px_rgba(2,6,23,0.65)]" data-motion="hero">
        <div class="absolute inset-0">
            <img 
                src="{{ $category->cover_image ? asset('storage/' . $category->cover_image) : asset('images/default.jpg') }}"
                alt="دسته‌بندی {{ $category->name }}"
                class="h-full w-full object-cover opacity-60"
            />
            <div class="absolute inset-0 bg-gradient-to-br from-[#020617]/90 via-[#020617]/40 to-transparent"></div>
        </div>

        <div class="relative z-10 flex flex-col gap-6 px-6 py-10 text-white sm:px-10 lg:flex-row lg:items-center lg:justify-between">
            <div class="space-y-3 max-w-2xl">
                <p class="text-xs uppercase tracking-[0.5em] text-white/70">Category</p>
                <h1 class="text-3xl font-black">{{ $category->name }}</h1>
                @if ($category->description)
                    <p class="text-sm text-white/70">{{ Str::limit($category->description, 160) }}</p>
                @endif
            </div>

            <form action="{{ url()->current() }}" method="GET"
                  class="flex flex-col gap-3 rounded-[28px] border border-white/15 bg-white/10 p-4 text-sm text-white/80 backdrop-blur-xl sm:flex-row sm:items-center sm:gap-4">
                <label for="province" class="text-xs uppercase tracking-[0.4em] text-white/60">انتخاب استان</label>
                <select name="province" id="province" onchange="this.form.submit()"
                        class="w-full rounded-2xl border border-white/20 bg-white/5 px-4 py-2 text-white focus:border-[#9ef0ea] focus:ring-0">
                    <option class="text-slate-900" value="">کل کشور</option>
                    @foreach($provinces as $province)
                        <option class="text-slate-900" value="{{ $province }}" {{ request('province') == $province ? 'selected' : '' }}>
                            {{ $province }}
                        </option>
                    @endforeach
                </select>
            </form>
        </div>
    </section>

    <section class="space-y-6 mt-10">
        <div class="flex flex-wrap items-center justify-between gap-4 text-white">
            <div>
                <p class="text-xs uppercase tracking-[0.4em] text-white/60">Stories</p>
                <h2 class="text-2xl font-bold">مطالب مرتبط با {{ $category->name }}</h2>
            </div>
            <span class="rounded-2xl border border-white/10 px-4 py-2 text-xs text-white/60">
                {{ $posts->total() }} مقاله
            </span>
        </div>

        <div class="grid gap-6 lg:grid-cols-3">
            @forelse ($posts as $post)
                <x-blog-card :post="$post" />
            @empty
                <div class="col-span-full rounded-[32px] border border-white/10 bg-white/5 p-10 text-center text-white/70">
                    پست یافت نشد
                </div>
            @endforelse
        </div>

        <div class="mt-8">
            {{ $posts->links() }}
        </div>
    </section>
</x-blog-layout>
