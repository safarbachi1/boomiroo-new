<x-blog-layout>
    <section class="relative overflow-hidden rounded-[44px] border border-slate-200 bg-white shadow-[0_30px_80px_rgba(0,0,0,0.1)]" data-motion="hero">
    <div class="absolute inset-0">
        <img 
            src="{{ $category->cover_image ? asset('storage/' . $category->cover_image) : asset('images/default.jpg') }}"
            alt="دسته‌بندی {{ $category->name }}"
                class="h-full w-full object-cover opacity-60"
        />
            <div class="absolute inset-0 bg-gradient-to-br from-white/95 via-white/70 to-transparent"></div>
    </div>

        <div class="relative z-5 flex flex-col gap-6 px-6 py-10 text-slate-900 sm:px-10 lg:flex-row lg:items-center lg:justify-between">
            <div class="space-y-3 max-w-2xl">
                <p class="text-xs uppercase tracking-[0.5em] text-slate-600">Category</p>
                <h1 class="text-3xl font-black text-[#159d9b]">{{ $category->name }}</h1>
            @if ($category->description)
                    <p class="text-sm text-slate-700">{{ Str::limit($category->description, 160) }}</p>
            @endif
        </div>

        <form action="{{ url()->current() }}" method="GET"
                  class="flex flex-col gap-3 rounded-[28px] border border-slate-200 bg-white/90 p-4 text-sm text-slate-700 backdrop-blur-xl sm:flex-row sm:items-center sm:gap-4">
                <label for="province" class="text-xs uppercase tracking-[0.4em] text-slate-600">انتخاب استان</label>
            <select name="province" id="province" onchange="this.form.submit()"
                        class="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2 text-slate-900 focus:border-[#159d9b] focus:ring-0">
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
        <div class="flex flex-wrap items-center justify-between gap-4 text-slate-900">
            <div>
                <p class="text-xs uppercase tracking-[0.4em] text-slate-600">Stories</p>
                <h2 class="text-2xl font-bold">مطالب مرتبط با {{ $category->name }}</h2>
            </div>
            <span class="rounded-2xl border border-slate-200 px-4 py-2 text-xs text-slate-600">
                {{ $posts->total() }} مقاله
            </span>
        </div>

        <div class="grid gap-6 lg:grid-cols-3">
                @forelse ($posts as $post)
                <x-blog-card :post="$post" />
                    @empty
                <div class="col-span-full rounded-[32px] border border-slate-200 bg-white p-10 text-center text-slate-600">
                    پست یافت نشد
                    </div>
                @endforelse
            </div>

        <div class="mt-8">
                {{ $posts->links() }}
        </div>
    </section>
</x-blog-layout>
