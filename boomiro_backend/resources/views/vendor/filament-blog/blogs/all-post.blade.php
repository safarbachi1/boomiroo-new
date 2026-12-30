<x-blog-layout>
    <section class="text-center text-slate-900 space-y-3" data-motion="hero">
        <p class="text-xs uppercase tracking-[0.5em] text-slate-600">Archive</p>
        <h1 class="text-3xl font-black">همه مقالات بومیرو</h1>
        <p class="text-sm text-slate-700">مرور کامل‌ترین مجموعه از داستان‌ها، برنامه سفر و تجربه‌های محلی</p>
    </section>

    <section class="mt-12 space-y-6">
        <div class="grid gap-6 lg:grid-cols-3">
                @forelse ($posts as $post)
                    <x-blog-card :post="$post"/>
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
