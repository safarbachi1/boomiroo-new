<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" class="theme-light">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <link rel="icon" href="{{ $setting?->faviconImage }}" type="image/x-icon" />
    {!! \Firefly\FilamentBlog\Facades\SEOMeta::generate() !!}
    {!! $setting?->google_console_code !!}
    {!! $setting?->google_analytic_code !!}
    {!! $setting?->google_adsense_code !!}
    <!-- Fonts -->
    <link href="{{ asset('build/assets/app-CnZ_JX1s.css') }}" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/@n8n/chat/dist/style.css" rel="stylesheet" />

    <!-- Scripts -->
    <script src="{{ asset('build/assets/app-Bnjr9juw.js') }}"></script>
    <link rel="stylesheet" href="{{ asset('fonts/style.css') }}">
    <!-- Scripts -->
    <script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js"></script>
    <script>
        (function() {
            const storageKey = 'boomiro-theme';
            try {
                const doc = document.documentElement;
                const saved = localStorage.getItem(storageKey);
                const theme = saved ?? 'theme-light';
                doc.classList.remove('theme-light', 'theme-dark');
                doc.classList.add(theme);
            } catch (error) {
                console.error(error);
            }
        })();
    </script>
    <style>
        :root {
            --boomiro-bg: #f7fbff;
            --boomiro-fg: #0f172a;
            --boomiro-card: rgba(255, 255, 255, 0.92);
            --boomiro-border: rgba(15, 23, 42, 0.08);
        }

        .theme-dark {
            --boomiro-bg: #020617;
            --boomiro-fg: #f1f5f9;
            --boomiro-card: rgba(15, 23, 42, 0.85);
            --boomiro-border: rgba(255, 255, 255, 0.08);
        }

        body {
            background-color: var(--boomiro-bg);
            color: var(--boomiro-fg);
            transition: background-color 0.4s ease, color 0.4s ease;
        }

        .floating-shape {
            background-color: rgba(56, 189, 248, 0.25) !important;
            filter: blur(90px);
            opacity: 0.45;
        }

        .text-slate-100 {
            color: #0f172a !important;
        }

        .bg-slate-900,
        .bg-slate-900\/90 {
            background-color: #eef2ff !important;
            color: #0f172a !important;
        }

        [class*="border-white/10"] {
            border-color: rgba(15, 23, 42, 0.1) !important;
        }

        .bg-[#040b18]\/85 {
            background-color: rgba(248, 250, 255, 0.85) !important;
        }

        .theme-toggle {
            border-color: rgba(15, 23, 42, 0.15) !important;
            background-color: rgba(255, 255, 255, 0.9) !important;
            color: #0f172a;
        }

        footer a {
            color: #0f172a;
        }

        #blog-loader {
            position: fixed;
            inset: 0;
            background: radial-gradient(circle at center, rgba(247, 251, 255, 0.98), rgba(238, 242, 255, 0.95));
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 1000;
            transition: opacity 0.6s ease;
        }

        .loader-card {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 1.25rem;
            padding: 2.5rem 3rem;
            border-radius: 28px;
            border: 1px solid rgba(21, 157, 155, 0.2);
            background: rgba(255, 255, 255, 0.9);
            backdrop-filter: blur(18px);
            box-shadow: 0 25px 80px rgba(0, 0, 0, 0.1);
        }

        .loader-ring {
            width: 72px;
            height: 72px;
            border-radius: 50%;
            border: 3px solid rgba(148, 233, 221, 0.15);
            border-top-color: #78f3e5;
            border-right-color: #38bdf8;
            animation: loaderSpin 1.2s linear infinite;
        }

        .loader-label {
            font-size: 0.7rem;
            letter-spacing: 0.5em;
            text-transform: uppercase;
            color: rgba(15, 23, 42, 0.6);
        }

        @keyframes loaderSpin {
            to {
                transform: rotate(360deg);
            }
        }

        .shadow-custom {
            box-shadow: rgba(0, 0, 0, 0.1) 0px 10px 15px -3px, rgba(0, 0, 0, 0.05) 0px 4px 6px -2px;
        }

        .grid-cols-4 {
            grid-template-columns: repeat(4, minmax(0, 1fr));
        }

        .royal-line {
            border: 1px solid #ffa200;
            position: relative;
        }

        .royal-line:after {
            content: "";
            background-color: #ffa200;
            width: 5px;
            height: 5px;
            position: absolute;
            bottom: -2px;
            left: -2px;
            transform: rotate(45deg);
        }

        .masked-icon-with-shadow {
            background-color: #ffa200 !important;
            -webkit-mask-image: url('{{ asset('storage/images/mask-icon-with-shadow.svg') }}');
            mask-image: url('{{ asset('storage/images/mask-icon-with-shadow.svg') }}');
            -webkit-mask-repeat: no-repeat;
            mask-repeat: no-repeat;
            -webkit-mask-size: cover;
            mask-size: cover;
        }

        body {
            font-family: IRANSans;
            font-style: normal;
            direction: rtl !important;
        }

        .rtl {
            direction: rtl;
        }

        .ltr {
            direction: ltr;
        }

        .line-clamp-2 {
            overflow: hidden;
            display: -webkit-box;
            -webkit-box-orient: vertical;
            -webkit-line-clamp: 2;
        }

        :root {
            --chat--color-primary: #159d9b;
            /* رنگ اصلی بومیرو */
            --chat--color-primary-shade-50: #128a88;
            --chat--color-primary-shade-100: #117b7a;
            --chat--color-background-xlight: #e0f7f7;
            --chat--message--font-size: 14px;
            --chat--message--padding: 10px 14px;
            --chat--message--border-radius: 15px;
            --chat--message--margin-bottom: 10px;
            --chat--message-line-height: 1.5;
            --chat--message--bot--color: #4a4a4a;
            --chat--message--bot--background: #c8fffe12;
            --chat--message--bot--border: 1px solid #159d9b;
            --chat--message--user--color: #fff;
            --chat--message--user--background: #ffa200;
            --chat--message--user--border: 1px solid #9f6707;
            --chat--message--pre--background: #d0eff0;
            --chat--spacing: 12px;
            --chat--border-radius: 15px;
            --chat--color-light-shade-100: #a4d9d9;
            --chat--window--bottom: 20px;
            --chat--window--right: 20px;
            --chat--window--z-index: 9999;
            --chat--window--width: 350px;
            --chat--window--height: 75vh;
            --chat--window--border: 1px solid #a4d9d9;
            --chat--window--border-radius: 15px;
            --chat--window--margin-bottom: 10px;
            --chat--toggle--background: #159d9b;
            --chat--toggle--color: #fff;
            --chat--toggle--width: 45px;
            --chat--toggle--height: 45px;
            --chat--header--background: #094a49;
            --chat--toggle--border-radius: 50%;
            --chat--toggle--hover--background: #056273;
            --chat--toggle--active--background: #0f7a75;
            --chat--color-typing: #128a88;
            --spacing-xs: 6px;
            --spacing-s: 10px;
            --spacing-m: 16px;
            --spacing-l: 24px;
            --spacing-2xs: 4px;
            --spacing-5xs: 2px;
            --font-line-height-regular: 1.4;
            --border-color-light: #a4d9d9;
            --border-radius-base: 10px;
            --color-text-base: #4a4a4a;
            --color-button-secondary-border: #128a88;
            --color-background-xlight: #fff0f5;
        }

        .chat-header p {
            color: #d5fffe;
        }

        .chat-body::-webkit-scrollbar {
            height: 8px;
            width: 8px;
        }

        .chat-body::-webkit-scrollbar-track {
            background: #f0f0f0;
            border-radius: 10px;
        }

        .chat-body::-webkit-scrollbar-thumb {
            background: #89a3a3;
            border-radius: 10px;
            border: 1px solid #f0f0f0;
        }

        /* راست‌چین کلی برای چت */
        .recycle-scroller-wrapper,
        .recycle-scroller,
        .recycle-scroller-items-wrapper,
        .recycle-scroller-item,
        .chat-message,
        .chat-window-wrapper,
        .chat-window,
        .chat-layout,
        .chat-message-typing,
        .chat-messages-list {
            direction: rtl;
            font-family: 'IRANSans', Tahoma, Arial, sans-serif;
        }

        .chat-header {
            gap: 0px !important;
        }

        /* اسکرول و ارتفاع */
        .recycle-scroller-wrapper {
            height: 100%;
            width: 100%;
            overflow: auto;
            flex: 1 1 auto;
        }

        /* پیام‌ها */
        .chat-message {
            display: block;
            position: relative;
            max-width: fit-content;
            font-size: var(--chat--message--font-size);
            padding: var(--chat--message--padding);
            border-radius: var(--chat--message--border-radius);
            scroll-margin: 3rem;
            word-wrap: break-word;
            line-height: var(--chat--message-line-height);
        }

        /* دکمه‌های عملیاتی پیام */
        .chat-message .chat-message-actions {
            position: absolute;
            bottom: calc(100% - 0.5rem);
            right: 0;
            opacity: 0;
            transform: translateY(-0.25rem);
            display: flex;
            gap: 1rem;
            transition: opacity 0.3s ease;
        }

        .chat-message:hover .chat-message-actions {
            opacity: 1;
        }

        /* پیام کاربر (چپ به راست معکوس به راست‌چین) */
        .chat-message.chat-message-from-user {
            color: var(--chat--message--user--color);
            margin-right: auto;
            margin-left: 0 !important;
            background-color: var(--chat--message--user--background);
            border: var(--chat--message--user--border);
        }

        /* پیام بات */
        .chat-message.chat-message-from-bot {
            color: var(--chat--message--bot--color);
            background-color: var(--chat--message--bot--background);
            border: var(--chat--message--bot--border);
        }

        /* فاصله بین پیام‌ها */
        .chat-message+.chat-message {
            margin-top: var(--chat--message--margin-bottom);
        }

        /* متن درون پیام */
        .chat-message>.chat-message-markdown {
            display: block;
            box-sizing: border-box;
            font-size: inherit;
        }

        .chat-message>.chat-message-markdown>*:first-child {
            margin-top: 0;
        }

        .chat-message>.chat-message-markdown>*:last-child {
            margin-bottom: 0;
        }

        /* کدها داخل پیام */
        .chat-message>.chat-message-markdown pre {
            font-family: monospace, monospace;
            font-size: inherit;
            margin: 0;
            white-space: pre-wrap;
            box-sizing: border-box;
            padding: var(--chat--spacing);
            background: var(--chat--message--pre--background);
            border-radius: var(--chat--border-radius);
        }

        .chat-powered-by {
            display: none;
        }

        .chat-input-send-button {
            color: #159d9b !important;
        }

        /* پنجره چت */
        .chat-window-wrapper {
            position: fixed;
            display: flex;
            flex-direction: column;
            bottom: var(--chat--window--bottom);
            left: var(--chat--window--right);
            /* چون راست‌چین تغییر دادیم */
            z-index: var(--chat--window--z-index);
            max-width: calc(100% - var(--chat--window--right, var(--chat--spacing)) * 2);
            max-height: calc(100% - var(--chat--window--bottom, var(--chat--spacing)) * 2);
        }

        .chat-window-wrapper .chat-window {
            display: flex;
            width: var(--chat--window--width);
            height: var(--chat--window--height);
            max-width: 100%;
            max-height: 100%;
            border: var(--chat--window--border);
            border-radius: var(--chat--window--border-radius);
            margin-bottom: var(--chat--window--margin-bottom);
            overflow: hidden;
            transform-origin: bottom left;
            /* تغییر به چپ برای راست‌چین */
            background: white;
            box-shadow: 0 4px 12px rgb(0 0 0 / 0.1);
        }

        .chat-window-wrapper .chat-window-toggle {
            flex: 0 0 auto;
            background: var(--chat--toggle--background);
            color: var(--chat--toggle--color);
            cursor: pointer;
            width: var(--chat--toggle--width);
            height: var(--chat--toggle--height);
            border-radius: var(--chat--toggle--border-radius);
            /* تغییر به راست */
            transition: transform 0.3s ease, background 0.3s ease;
        }

        .chat-window-wrapper .chat-window-toggle:hover,
        .chat-window-wrapper .chat-window-toggle:focus {
            background: var(--chat--toggle--hover--background);
        }

        .chat-window-wrapper .chat-window-toggle:active {
            transform: scale(0.95);
            background: var(--chat--toggle--active--background);
        }

        /* متن در حال تایپ */
        .chat-message-typing .chat-message-typing-circle {
            background-color: var(--chat--color-typing);
        }

        /* پیام خالی */
        .empty {
            text-align: center;
            color: var(--color-text-base);
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: var(--spacing-xs);
            padding-inline: var(--spacing-m);
            padding-bottom: var(--spacing-l);
            overflow: hidden;
        }

        /* عنوان چت */
        .chat-heading {
            display: flex;
            justify-content: flex-start;
            align-items: center;
            font-weight: 600;
            font-size: 16px;
            color: var(--chat--color-primary);
        }

        /* دکمه بستن چت */
        .chat-close-button {
            display: flex;
            border: none;
            background: none;
            cursor: pointer;
            color: var(--chat--color-primary);
            font-size: 20px;
        }

        .chat-close-button:hover {
            color: var(--chat--color-primary-shade-100);
        }
    </style>
    <style>
        /* Blog Posts */
        article h1 {
            line-height: 1.2;
            font-size: 2rem;
            color: #424242;
            font-weight: 900;
            padding-bottom: 20px;
        }

        article h2 {
            line-height: 1.2;
            font-size: 1.5rem;
            color: #424242;
            font-weight: 800;
            padding-bottom: 10px;
        }

        article h3 {
            line-height: 1.2;
            font-size: 1.25rem;
            color: #424242;
            font-weight: 700;
            padding-bottom: 10px;
        }

        article h4 {
            line-height: 1.2;
            font-size: 1.2rem;
            color: #424242;
            font-weight: 600;
            padding-bottom: 10px;
        }

        article p {
            line-height: 1.75;
            letter-spacing: .2px;
            font-size: 1rem;
            color: #424242;
            font-weight: 400;
            margin-bottom: 1rem;
        }

        article ul {
            line-height: 1.7;
            padding-bottom: 5px;
        }

        article table {
            margin-top: 2rem;
            margin-bottom: 2rem;
            border-radius: 10px;
        }

        article table,
        article table td,
        article table th {
            border: 1px solid #ccc;
            padding: 5px 10px;
        }

        /* share this */
        .sharethis-inline-share-buttons {
            display: flex !important;
            flex-direction: column !important;
            justify-content: center !important;
            align-items: center !important;
        }

        .sharethis-inline-share-buttons .st-btn {
            width: 50px !important;
            height: 50px !important;
            display: flex !important;
            justify-content: center !important;
            align-items: center !important;
            margin-bottom: 10px !important;
            border-radius: 50px !important;
            margin-right: 0 !important
        }

        .sharethis-inline-share-buttons .st-btn img {
            top: 0 !important
        }

        .footer-texture {
            background-image: url('{{ asset('storage/images/footer-texture.png') }}') !important;
            background-repeat: repeat;
            background-size: cover;
            width: 100%;
        }

        @media only screen and (max-width: 700px) {
            .footer-texture {
                background-image: url('{{ asset('storage/images/footer-texture-mobile.png') }}') !important;
            }
        }

        .flex-center {
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .flex-start {
            display: flex;
            justify-content: start;
        }

        .flex-between {
            display: flex;
            justify-content: space-between;
        }

        .scrollbar-hide::-webkit-scrollbar {
            display: none;
        }

        .scrollbar-hide {
            -ms-overflow-style: none;
            /* IE and Edge */
            scrollbar-width: none;
            /* Firefox */
        }
    </style>
    <style>
        :root {
            --boomiro-primary: #159d9b;
            --boomiro-dark: #0f172a;
            --boomiro-ink: #020617;
        }

        body {
            font-family: 'IRANSans', 'Vazirmatn', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            background-color: #f7fbff;
            color: #0f172a;
            min-height: 100vh;
        }

        ::selection {
            background-color: rgba(21, 157, 155, 0.25);
            color: #0f172a;
        }

        .page-noise {
            background-image: radial-gradient(circle at 1px 1px, rgba(255, 255, 255, 0.07) 1px, transparent 0);
            background-size: 3px 3px;
            opacity: 0.4;
        }

        .floating-shape {
            filter: blur(70px);
            opacity: 0.55;
            animation: float 18s ease-in-out infinite alternate;
        }

        @keyframes float {
            from {
                transform: translate3d(0, -20px, 0) scale(1);
            }

            to {
                transform: translate3d(0, 20px, 0) scale(1.05);
            }
        }

        .glass-panel {
            backdrop-filter: blur(24px);
            background-color: rgba(255, 255, 255, 0.08);
        }

        .footer-highlight {
            background: radial-gradient(circle at top, rgba(21, 157, 155, 0.25), rgba(15, 23, 42, 0.9));
        }

        .line-clamp-2 {
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
        }

        .line-clamp-3 {
            display: -webkit-box;
            -webkit-line-clamp: 3;
            -webkit-box-orient: vertical;
            overflow: hidden;
        }

        [x-cloak] {
            display: none !important;
        }

        /* Custom animations for tourism website */
        @keyframes fadeInUp {
            from {
                opacity: 0;
                transform: translateY(30px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }

        @keyframes slideInRight {
            from {
                opacity: 0;
                transform: translateX(30px);
            }
            to {
                opacity: 1;
                transform: translateX(0);
            }
        }

        @keyframes scaleIn {
            from {
                opacity: 0;
                transform: scale(0.9);
            }
            to {
                opacity: 1;
                transform: scale(1);
            }
        }

        .animate-in {
            animation: fadeInUp 0.8s ease-out forwards;
        }

        /* Enhanced hover effects */
        .hover-lift {
            transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .hover-lift:hover {
            transform: translateY(-8px) scale(1.02);
        }

        /* Fix for overlapping elements */
        .pointer-events-none {
            pointer-events: none;
        }

        .pointer-events-auto {
            pointer-events: auto;
        }

        /* Ensure proper stacking context */
        .relative {
            position: relative;
        }

        /* Enhanced focus states for accessibility */
        input:focus,
        button:focus,
        a:focus {
            outline: 2px solid rgba(21, 157, 155, 0.5);
            outline-offset: 2px;
        }

        /* Smooth scroll behavior */
        html {
            scroll-behavior: smooth;
        }

        /* Enhanced backdrop blur for better performance */
        .backdrop-blur-2xl {
            backdrop-filter: blur(40px);
            -webkit-backdrop-filter: blur(40px);
        }

        /* Custom gradient text */
        .gradient-text {
            background: linear-gradient(135deg, #159d9b, #38bdf8, #159d9b);
            background-size: 200% 200%;
            -webkit-background-clip: text;
            background-clip: text;
            -webkit-text-fill-color: transparent;
            animation: gradientShift 3s ease-in-out infinite;
        }

        @keyframes gradientShift {
            0%, 100% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
        }

        /* Enhanced shadow effects */
        .shadow-3xl {
            box-shadow: 0 35px 100px rgba(0, 0, 0, 0.25);
        }

        /* Improved focus states */
        .focus-ring {
            transition: all 0.2s ease-in-out;
        }

        .focus-ring:focus {
            outline: none;
            box-shadow: 0 0 0 3px rgba(21, 157, 155, 0.3);
        }

        /* Tourism-specific animations */
        .float-gentle {
            animation: floatGentle 6s ease-in-out infinite;
        }

        @keyframes floatGentle {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            50% { transform: translateY(-10px) rotate(1deg); }
        }

        /* Enhanced card hover states */
        .card-hover {
            transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .card-hover:hover {
            transform: translateY(-12px) scale(1.03);
            box-shadow: 0 40px 120px rgba(21, 157, 155, 0.25);
        }

        /* Staggered animation delays */
        .stagger-1 { animation-delay: 0.1s; }
        .stagger-2 { animation-delay: 0.2s; }
        .stagger-3 { animation-delay: 0.3s; }
        .stagger-4 { animation-delay: 0.4s; }
        .stagger-5 { animation-delay: 0.5s; }
    </style>
</head>

<body class="text-slate-900 antialiased">
    <div id="blog-loader">
        <div class="loader-card">
            <div class="loader-ring"></div>
            <img src="{{ asset('storage/images/favicon.png') }}" alt="Boomiro" class="h-12 w-auto" />
            <p class="loader-label">مجله بومیرو</p>
        </div>
    </div>
    <div
        class="relative isolate min-h-screen overflow-hidden bg-gradient-to-b from-[#f7fbff] via-[#eef2ff] to-[#e0f2fe]">
        <div class="pointer-events-none absolute inset-0 page-noise mix-blend-soft-light" aria-hidden="true"></div>
        <div class="floating-shape absolute -left-12 top-[-12%] h-[440px] w-[440px] rounded-full bg-[#159d9b]/35"
            data-scroll-parallax data-scroll-speed="0.12" aria-hidden="true"></div>
        <div class="floating-shape absolute right-[-8%] top-10 h-[520px] w-[520px] rounded-full bg-[#7dd3fc]/25"
            data-scroll-parallax data-scroll-speed="-0.08" aria-hidden="true"></div>
        <div class="floating-shape absolute bottom-[-18%] left-1/2 h-[360px] w-[360px] -translate-x-1/2 rounded-full bg-white/10"
            data-scroll-parallax data-scroll-speed="0.05" aria-hidden="true"></div>

        <div class="relative z-10 flex flex-col pt-20">
            <x-blog-header title="{{ $setting?->title }}" logo="{{ $setting?->faviconImage }}" />

            <main class="relative flex-1 px-4 pb-24 pt-8 sm:px-6 lg:px-8">
                <div class="mx-auto w-full max-w-7xl">
                    {{ $slot }}
                </div>
            </main>

            <footer class="relative px-4 pb-12 sm:px-6 lg:px-8">
                <div class="mx-auto w-full max-w-7xl">
                    <div class="relative overflow-hidden rounded-[44px] border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-slate-100 p-10 shadow-2xl">
                        <div class="pointer-events-none absolute inset-y-0 right-[-10%] hidden w-1/2 opacity-60 lg:block" aria-hidden="true">
                            <div class="floating-shape h-full w-full rounded-full bg-[#159d9b]/20" data-scroll-parallax data-scroll-speed="-0.02"></div>
                        </div>

                        @php
                            $categories = \Firefly\FilamentBlog\Models\Category::all();
                            $categories = $categories->sortByDesc('posts_count');
                            $categories = $categories->take(5);
                            $footerLinks = [
                                [
                                    'title' => 'راهنمای سفر',
                                    'items' => [
                                        ['label' => 'صفحه اصلی بومیرو', 'href' => 'https://boomiro.com'],
                                        ['label' => 'اقامتگاه‌ها', 'href' => 'https://boomiro.com/accommodations'],
                                        ['label' => 'تورهای منتخب', 'href' => 'https://boomiro.com/tours'],
                                        ['label' => 'وبلاگ بومیرو', 'href' => route('filamentblog.post.index')],
                                    ],
                                ],
                                [
                                    'title' => 'دسترسی سریع',
                                    'items' => [
                                        ['label' => 'تمام مقالات', 'href' => route('filamentblog.post.all')],
                                        ['label' => 'تماس با ما', 'href' => 'https://boomiro.com/contact_us'],
                                        ['label' => 'سوالات متداول', 'href' => 'https://boomiro.com/faq'],
                                        ['label' => 'درباره ما', 'href' => 'https://boomiro.com/about_us'],
                                        ['label' => 'ورود سر شاخه', 'href' => 'https://panel.boomiro.com/admin/login'],
                                        ['label' => 'ورود تورلیدر', 'href' => 'https://boomiro.com'],
                                    ],
                                ],
                            ];

                            $socials = [
                                'instagram' => 'https://www.instagram.com/boomiro',
                                'telegram' => 'https://t.me/boomiro',
                                'linkedin' => 'https://www.linkedin.com/company/boomiro',
                                'twitter' => 'https://x.com/boomiro',
                            ];
                        @endphp

                        <!-- Main Grid Layout: Brand + Links + Categories + Villa Links -->
                        <div class="grid gap-12 lg:grid-cols-[1.5fr_1fr_1fr_1.2fr]">
                            <!-- Brand Section -->
                            <div class="space-y-6">
                                <div class="flex items-center gap-4">
                                    <span class="flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-lg shadow-[#159d9b]/20">
                                        <img src="{{ asset('storage/images/favicon.png') }}" alt="Boomiro" class="h-11 w-11 object-contain">
                                    </span>
                                    <div>
                                        <p class="text-sm text-[#159d9b]">مجله الهام‌بخش سفر</p>
                                        <p class="text-2xl font-bold text-slate-900">مجله بومیرو</p>
                                    </div>
                                </div>
                                <p class="text-sm leading-8 text-slate-700">
                                    در بومیرو داستان مقصد‌ها، راهنمای اقامت، و تجربه سفرهای محلی را با نگاهی مدرن روایت می‌کنیم تا سفر بعدی‌تان را با الهام، آگاهی و اطمینان بسازید.
                                </p>
                                <div class="flex flex-wrap gap-3">
                                    @foreach ($socials as $network => $url)
                                        <a href="{{ $url }}" target="_blank" rel="noopener" aria-label="{{ $network }}"
                                           class="group inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 text-slate-700 transition-all duration-300 hover:border-[#159d9b] hover:text-[#159d9b]">
                                            @switch($network)
                                                @case('instagram')
                                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.5">
                                                        <rect x="3" y="3" width="18" height="18" rx="6"></rect>
                                                        <circle cx="12" cy="12" r="4.25"></circle>
                                                        <circle cx="17" cy="7" r="1.2" fill="currentColor"></circle>
                                                    </svg>
                                                @break
                                                @case('telegram')
                                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.5">
                                                        <path stroke-linecap="round" stroke-linejoin="round" d="M21 4 3 11.4l6.14 2.28L12 21l3.18-6.14L21 4z"></path>
                                                    </svg>
                                                @break
                                                @case('linkedin')
                                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.5">
                                                        <path stroke-linecap="round" stroke-linejoin="round" d="M6.5 9.5V18M6.5 6V6.01M10.5 9.5V18M17.5 18v-5.25a3.25 3.25 0 0 0-6.5 0V18"></path>
                                                    </svg>
                                                @break
                                                @default
                                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.5">
                                                        <path stroke-linecap="round" stroke-linejoin="round" d="M3 3h3l6 8.5L18 3h3l-7.25 10L21 21h-3l-6-8.5L6 21H3l7.3-10z"></path>
                                                    </svg>
                                            @endswitch
                                        </a>
                                    @endforeach
                                </div>
                            </div>
                            
                            <!-- Navigation Links -->
                            @foreach ($footerLinks as $section)
                                <div class="space-y-5">
                                    <div>
                                        <p class="text-xs uppercase tracking-[0.4em] text-slate-500">Explore</p>
                                        <h4 class="mt-2 text-lg font-semibold text-slate-900">{{ $section['title'] }}</h4>
                                    </div>
                                    <ul class="space-y-3 text-sm text-slate-700">
                                        @foreach ($section['items'] as $item)
                                            <li>
                                                <a href="{{ $item['href'] }}" class="group flex items-center gap-2 transition hover:text-[#159d9b]">
                                                    <span class="h-1 w-1 rounded-full bg-slate-400 opacity-0 transition group-hover:opacity-100"></span>
                                                    <span>{{ $item['label'] }}</span>
                                                </a>
                                            </li>
                                        @endforeach
                                    </ul>
                                    
                                </div>
                            @endforeach
                                
                            <!-- Categories Section -->
                            <div class="space-y-5">
                                <div>
                                    <p class="text-xs uppercase tracking-[0.4em] text-slate-500">Topics</p>
                                    <h4 class="mt-2 text-lg font-semibold text-slate-900">دسته‌بندی محبوب</h4>
                                </div>
                                <div class="space-y-3">
                                    @foreach ($categories->take(3) as $category)
                                        <a href="{{ route('filamentblog.category.post', $category->slug) }}"
                                           class="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 transition hover:border-[#159d9b] hover:bg-slate-50">
                                            <span>{{ $category->name }}</span>
                                            <span class="text-xs text-[#159d9b]">{{ $category->posts_count }} مطلب</span>
                                        </a>
                                    @endforeach
                                </div>
                            </div>
                        </div>

                        <!-- Villa Links Section - Full Width -->
                        <div class="mt-6 space-y-5">
                            <div>
                                <p class="text-xs uppercase tracking-[0.4em] text-slate-500">Links</p>
                                <h4 class="mt-2 text-lg font-semibold text-slate-900">لینک‌ها</h4>
                            </div>
                            <div class="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
                                <a href="https://boomiro.com/villas" class="flex items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 transition hover:border-[#159d9b] hover:bg-slate-50">
                                    <span>اجاره ویلا</span>
                                </a>
                                <a href="https://boomiro.com/villas/north" class="flex items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 transition hover:border-[#159d9b] hover:bg-slate-50">
                                    <span>اجاره ویلا شمال</span>
                                </a>
                                <a href="https://boomiro.com/jungle-cottages" class="flex items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 transition hover:border-[#159d9b] hover:bg-slate-50">
                                    <span>اجاره کلبه جنگلی</span>
                                </a>
                                <a href="https://boomiro.com/villas/pool" class="flex items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 transition hover:border-[#159d9b] hover:bg-slate-50">
                                    <span>اجاره ویلا استخردار</span>
                                </a>
                                <a href="https://boomiro.com/suites/kish" class="flex items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 transition hover:border-[#159d9b] hover:bg-slate-50">
                                    <span>اجاره سوئیت در کیش</span>
                                </a>
                                <a href="https://boomiro.com/villas/kordan" class="flex items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 transition hover:border-[#159d9b] hover:bg-slate-50">
                                    <span>اجاره ویلا در کردان</span>
                                </a>
                                <a href="https://boomiro.com/villas/ramsar" class="flex items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 transition hover:border-[#159d9b] hover:bg-slate-50">
                                    <span>اجاره ویلا رامسر</span>
                                </a>
                                <a href="https://boomiro.com/suites/tehran" class="flex items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 transition hover:border-[#159d9b] hover:bg-slate-50">
                                    <span>اجاره سوئیت در تهران</span>
                                </a>
                                <a href="https://boomiro.com/rural-houses" class="flex items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 transition hover:border-[#159d9b] hover:bg-slate-50">
                                    <span>اجاره خانه روستایی</span>
                                </a>
                                <a href="https://boomiro.com/villas/around-tehran" class="flex items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 transition hover:border-[#159d9b] hover:bg-slate-50">
                                    <span>اجاره ویلا اطراف تهران</span>
                                </a>
                            </div>
                        </div>

                        <!-- Call to Action Section -->
                        <div class="mt-12 flex flex-col gap-6 rounded-3xl border border-slate-200 bg-white p-6 text-slate-900 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <p class="text-xs uppercase tracking-[0.5em] text-[#159d9b]">Stay inspired</p>
                                <h5 class="mt-2 text-lg font-semibold text-slate-900">دریافت تازه‌ترین راهنماهای سفر</h5>
                                <p class="text-sm text-slate-700">برای تجربه‌ای شخصی‌سازی‌شده به بومیرو سر بزنید.</p>
                            </div>
                            <a href="https://boomiro.com" target="_blank" rel="noopener"
                               class="inline-flex items-center justify-center rounded-2xl bg-[#159d9b] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#159d9b]/30 transition hover:bg-[#13b3b1]">
                                شروع برنامه‌ریزی سفر
                                <svg xmlns="http://www.w3.org/2000/svg" class="mr-2 h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 5h10v10m0-10L5 19"></path>
                                </svg>
                            </a>
                        </div>
                    </div>

                    <!-- Copyright Section -->
                    <div class="mt-8 flex flex-col gap-3 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between">
                        <p>© {{ now()->year }} Boomiro. تمام حقوق برای مجله بومیرو محفوظ است.</p>
                        <div class="flex flex-wrap gap-4">
                            <a href="https://boomiro.com/privacy" class="transition hover:text-[#159d9b]">حریم خصوصی</a>
                            <a href="https://boomiro.com/terms" class="transition hover:text-[#159d9b]">قوانین استفاده</a>
                            <a href="mailto:info@boomiro.com" class="transition hover:text-[#159d9b]">info@boomiro.com</a>
                        </div>
                    </div>
                </div>
            </footer>

            <div
                class="fixed bottom-5 left-1/2 z-40 w-[calc(100%-3rem)] max-w-md -translate-x-1/2 rounded-[30px] border border-slate-200 bg-white/90 px-6 py-3 text-xs font-semibold text-slate-900 shadow-[0_25px_60px_rgba(0,0,0,0.15)] backdrop-blur-2xl sm:hidden">
                <div class="flex items-center justify-between">
                    <a href="{{ route('filamentblog.post.index') }}"
                        class="flex flex-col items-center gap-1 transition hover:text-[#159d9b]">
                        <span class="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 24 24"
                                fill="none" stroke="currentColor" stroke-width="1.5">
                                <path stroke-linecap="round" stroke-linejoin="round"
                                    d="m3 11 9-8 9 8v9a2 2 0 0 1-2 2h-3.5a1.5 1.5 0 0 1-1.5-1.5V16a1.5 1.5 0 0 0-1.5-1.5H12" />
                            </svg>
                        </span>
                        صفحه اصلی
                    </a>
                    <a href="{{ route('filamentblog.post.all') }}"
                        class="flex flex-col items-center gap-1 transition hover:text-[#159d9b]">
                        <span class="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 24 24"
                                fill="none" stroke="currentColor" stroke-width="1.5">
                                <path stroke-linecap="round" stroke-linejoin="round"
                                    d="M5 4h14a1 1 0 0 1 1 1v13.17a1 1 0 0 1-1.555.832L12 15l-6.445 4A1 1 0 0 1 4 18.17V5a1 1 0 0 1 1-1Z" />
                            </svg>
                        </span>
                        مقالات
                    </a>
                    <a href="https://boomiro.com/accommodations"
                        class="flex flex-col items-center gap-1 transition hover:text-[#159d9b]">
                        <span class="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 24 24"
                                fill="none" stroke="currentColor" stroke-width="1.5">
                                <path stroke-linecap="round" stroke-linejoin="round"
                                    d="M3 12 12 3l9 9M6 10v10h12V10" />
                            </svg>
                        </span>
                        اقامتگاه
                    </a>
                    <a href="https://boomiro.com/tours"
                        class="flex flex-col items-center gap-1 transition hover:text-[#159d9b]">
                        <span class="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 24 24"
                                fill="none" stroke="currentColor" stroke-width="1.5">
                                <path stroke-linecap="round" stroke-linejoin="round"
                                    d="M9 12h6m-3 4v-8m0 10a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z" />
                            </svg>
                        </span>
                        تورها
                    </a>
                </div>
            </div>
        </div>
    </div>

    <script src="https://www.google.com/recaptcha/api.js"></script>
    <script>
    element.style.willChange = 'transform';

    const cleanup = scroll((progress, info) => {
    const current = axis === 'x' ? info.x.current : info.y.current;

    if (rafId) {
    cancelAnimationFrame(rafId);
    }

    rafId = requestAnimationFrame(() => {
    const translate = current * speed * -1;
    element.style.transform = axis === 'x'
    ? `translate3d(${translate}px, 0, 0)`
    : `translate3d(0, ${translate}px, 0)`;
    element.style.opacity = Math.min(1, 0.35 + Math.abs(progress) * 0.8);
    });

    scrollCleanups.push(() => {
    if (rafId) {
    cancelAnimationFrame(rafId);
    }
    cleanup();
    });
    };

    const initializeMotion = () => {
    inView("[data-motion='fade-up']", ({ target }) => {
    animate(
    target,
    { opacity: [0, 1], y: [32, 0] },
    {
    duration: 0.7,
    delay: target.dataset.motionDelay ? parseFloat(target.dataset.motionDelay) : 0,
    easing: 'cubic-bezier(0.19, 1, 0.22, 1)',
    }
    );
    }, { amount: 0.2 });

    document.querySelectorAll("[data-motion='hero']").forEach((target) => {
    if (target.dataset.motionBound) {
    return;
    }
    target.dataset.motionBound = 'true';
    animate(target, { opacity: [0, 1], y: [40, 0], scale: [0.98, 1] }, { duration: 0.9, easing: 'cubic-bezier(0.16, 1,
    0.3, 1)' });
    });

    document.querySelectorAll("[data-motion='stagger-parent']").forEach((parent) => {
    if (parent.dataset.motionBound) {
    return;
    }
    parent.dataset.motionBound = 'true';
    const children = parent.querySelectorAll("[data-motion='stagger-item']");
    if (children.length) {
    animate(children, { opacity: [0, 1], y: [24, 0] }, {
    delay: stagger(0.08),
    duration: 0.5,
    easing: 'ease-out',
    });
    }
    });

    const bindHover = (selector, states) => {
    document.querySelectorAll(selector).forEach((element) => {
    if (element.dataset.motionHoverBound) {
    return;
    }
    element.dataset.motionHoverBound = 'true';
    element.addEventListener('mouseenter', () => {
    animate(element, states.enter, { duration: 0.4, easing: 'ease-out' });
    });
    element.addEventListener('mouseleave', () => {
    animate(element, states.leave, { duration: 0.5, easing: 'ease-out' });
    });
    });
    };

    bindHover('[data-motion-hover="lift"]', {
    enter: { y: -8, boxShadow: '0 25px 45px rgba(15,23,42,0.18)' },
    leave: { y: 0, boxShadow: '0 15px 30px rgba(15,23,42,0.08)' },
    });

    bindHover('[data-motion-hover="tilt"]', {
    enter: { scale: 1.02 },
    leave: { scale: 1 },
    });

    bindParallax();
    };

    document.addEventListener('DOMContentLoaded', initializeMotion);
    document.addEventListener('livewire:navigated', initializeMotion);
    </script>
    @stack('scripts')

    <script>
        (function() {
            const storageKey = 'boomiro-theme';
            const doc = document.documentElement;

            const applyTheme = (theme) => {
                doc.classList.remove('theme-dark', 'theme-light');
                doc.classList.add(theme);
                try {
                    localStorage.setItem(storageKey, theme);
                } catch (error) {
                    console.error(error);
                }

                document.querySelectorAll('[data-theme-icon]').forEach((icon) => {
                    const target = icon.dataset.themeIcon;
                    const isLightTheme = theme === 'theme-light';
                    icon.classList.toggle('hidden', (target === 'light' && !isLightTheme) || (target ===
                        'dark' && isLightTheme));
                });
            };

            const initTheme = () => {
                let saved = null;
                try {
                    saved = localStorage.getItem(storageKey);
                } catch (error) {
                    console.error(error);
                }
                return saved ?? 'theme-light';
            };

            document.addEventListener('DOMContentLoaded', () => {
                applyTheme(initTheme());

                document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
                    button.addEventListener('click', () => {
                        const nextTheme = doc.classList.contains('theme-light') ? 'theme-dark' :
                            'theme-light';
                        applyTheme(nextTheme);
                    });
                });

                const loader = document.getElementById('blog-loader');
                const hideLoader = () => {
                    if (!loader) {
                        return;
                    }

                    loader.style.opacity = '0';
                    loader.style.pointerEvents = 'none';
                    setTimeout(() => loader.remove(), 600);
                };

                window.addEventListener('load', () => setTimeout(hideLoader, 300));
                document.addEventListener('livewire:navigated', hideLoader);
            });
        })();
    </script>
</body>

</html>
