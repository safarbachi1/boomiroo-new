<x-blog-layout>
    <section class="text-center text-white space-y-3" data-motion="hero">
        <p class="text-xs uppercase tracking-[0.5em] text-white/60">Archive</p>
        <h1 class="text-3xl font-black">همه مقالات بومیرو</h1>
        <p class="text-sm text-white/70">مرور کامل‌ترین مجموعه از داستان‌ها، برنامه سفر و تجربه‌های محلی</p>
    </section>

    <section class="mt-12 space-y-6">
        <div class="grid gap-6 lg:grid-cols-3">
            @forelse ($posts as $post)
                <x-blog-card :post="$post"/>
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
