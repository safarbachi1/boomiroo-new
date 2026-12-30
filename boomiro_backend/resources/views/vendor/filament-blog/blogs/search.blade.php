<x-blog-layout>
    <section class="space-y-4 text-center text-slate-900" data-motion="hero">
        <p class="text-xs uppercase tracking-[0.6em] text-slate-600">Search</p>
        <h1 class="text-3xl font-black">نتایج جستجو برای "{{ request('query') }}"</h1>
        <p class="text-sm text-slate-700">در مجله بومیرو به دنبال مقصد، تجربه یا راهنمای خاصی هستید؟</p>
    </section>

    <section class="mt-10 space-y-6">
        <div class="grid gap-6 lg:grid-cols-3">
                @forelse ($posts as $post)
                   <x-blog-card :post="$post"/>
                    @empty
                <div class="col-span-full rounded-[32px] border border-slate-200 bg-white p-10 text-center text-slate-600">
                    نتیجه‌ای یافت نشد
                        </div>
                @endforelse
            </div>
        <div class="mt-8">
                {{ $posts->links() }}
        </div>
    </section>
</x-blog-layout>