@props(['post'])

<form action="{{ route('filamentblog.comment.store', ['post' => $post->slug]) }}"
      method="POST"
      id="comments"
      class="relative overflow-hidden rounded-[36px] border border-white/10 bg-white/5 p-8 text-white shadow-[0_20px_60px_rgba(2,6,23,0.55)] backdrop-blur-2xl"
      data-motion="fade-up">
    @csrf

    <div class="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#9ef0ea]/10 blur-3xl" aria-hidden="true"></div>
    <div class="absolute -left-20 -bottom-20 h-72 w-72 rounded-full bg-[#159d9b]/10 blur-3xl" aria-hidden="true"></div>

    <div class="relative space-y-6">
        <div>
            <p class="text-xs uppercase tracking-[0.6em] text-white/50">Feedback</p>
            <h3 class="mt-2 text-3xl font-semibold text-white">نظر شما درباره این تجربه چیست؟</h3>
            <p class="text-sm text-white/60">دیدگاه شما پس از بررسی تیم تحریریه منتشر می‌شود.</p>
        </div>

        <div>
            <label for="author-comment" class="mb-2 block text-sm font-semibold text-white/80">متن دیدگاه *</label>
            <div class="rounded-[28px] border border-white/10 bg-white/5 p-1">
                <textarea
                    name="comment"
                    rows="5"
                    placeholder="جزئیات تجربه یا نقد خود را بنویسید..."
                    id="author-comment"
                    class="min-h-[180px] w-full rounded-[24px] border-none bg-transparent px-6 py-4 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-0"></textarea>
            </div>
            @error('comment')
                <p class="mt-2 text-xs text-rose-400">{{ $message }}</p>
            @enderror
        </div>

        @if (session('success'))
            <div class="rounded-2xl border border-emerald-300/30 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-100">
                نظر برای تایید ارسال شد
            </div>
        @endif

        <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div class="text-xs text-white/50">
                با ثبت دیدگاه قوانین بومیرو را می‌پذیرم.
            </div>

            @if(auth()->user()?->canComment())
                <button
                    type="submit"
                    class="g-recaptcha inline-flex items-center gap-3 rounded-3xl bg-[#159d9b] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#159d9b]/40 transition hover:bg-[#13b3b1]"
                    @if(config('filamentblog.recaptcha.enabled'))
                        data-sitekey="{{ config('filamentblog.recaptcha.site_key') }}"
                    @endif
                    data-callback='onSubmit'
                    data-action='submit'>
                    ارسال دیدگاه
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M9 5h10v10M5 19 19 5"/>
                    </svg>
                </button>
            @else
                <a
                    href="{{ route(config('filamentblog.route.login.name')) }}"
                    class="inline-flex items-center gap-3 rounded-3xl border border-white/20 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:border-[#9ef0ea] hover:text-[#9ef0ea]">
                    ورود به حساب کاربری
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M15 12H3m12 0-4-4m4 4-4 4m8-9v10a4 4 0 0 1-4 4H7"/>
                    </svg>
                </a>
            @endif
        </div>
    </div>
</form>
