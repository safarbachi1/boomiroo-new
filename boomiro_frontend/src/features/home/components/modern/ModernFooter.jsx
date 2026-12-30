'use client';

import Link from 'next/link';
import { useState } from 'react';
import { usePublicStore } from '@/app/store/publicStore';

const trustBadges = [
  { id: 1, image: '/assets/img/logo/einamad1.jpg', alt: 'میراث فرهنگی' },
  {
    id: 2,
    href: 'https://logo.samandehi.ir/Verify.aspx?id=348522&p=xlaoaodsmcsidshwuiwkuiwk',
    image: 'https://logo.samandehi.ir/logo.aspx?id=348522&p=qftishwlaqgwujynodrfodrf',
    alt: 'ساماندهی',
  },
  {
    id: 3,
    href: 'https://trustseal.enamad.ir/?id=350675&Code=GjNxk3462rEzLfH9E8nL',
    image: 'https://trustseal.enamad.ir/logo.aspx?id=350675&Code=GjNxk3462rEzLfH9E8nL',
    alt: 'اینماد',
  },
  { id: 4, image: '/assets/img/logo/einamad4.png', alt: 'نشان اعتماد' },
];

const paymentBadges = [
  { id: 1, image: '/assets/img/payment/sep.png', alt: 'سپ' },
  { id: 2, image: '/assets/img/payment/behpardakht.jpeg', alt: 'به‌پرداخت ملت' },
  { id: 3, image: '/assets/img/payment/sadad.jpg', alt: 'سداد' },
];

export default function ModernFooter({ prefetchedData = null }) {
  const setOpenRulesSidebar = usePublicStore((s) => s.setOpenRulesSidebar);
  const setShowLogin = usePublicStore((s) => s.setShowLogin);
  const [hiddenBadges, setHiddenBadges] = useState({});

  const events = Array.isArray(prefetchedData?.blog_categories)
    ? prefetchedData.blog_categories.slice(0, 5)
    : [];

  return (
    <footer className="relative mt-6 w-full border-t-2 border-[#D99B26]/60 bg-[#062122] text-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-7 pb-6 md:grid-cols-12">
          {/* Brand & Mission */}
          <div className="space-y-3 md:col-span-5">
            <div className="flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/img/logo/logo-white.png"
                alt="بومیرو"
                className="h-9 w-auto object-contain"
              />
              <div>
                <div className="text-lg leading-none font-black text-white">بومیرو</div>
                <div className="mt-0.5 text-[10px] font-bold text-[#F0B849]">
                  اقامتگاه‌های بوم‌گردی، ویلا و تور
                </div>
              </div>
            </div>
            <p className="max-w-md text-xs leading-6 text-white/70">
              بومیرو یک کسب‌وکار اجتماعی در حوزه بوم‌گردی است؛ با هدف حفظ اصالت روستا، اشتغال
              پایدار روستایی و تجربه سفری امن و خانواده‌محور در سراسر ایران.
            </p>
            {/* Compact trust & payment badges in one clean row */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {trustBadges.map((b) =>
                hiddenBadges[b.id] ? null : b.href ? (
                  <a
                    key={b.id}
                    href={b.href}
                    target="_blank"
                    rel="noreferrer"
                    className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-white p-1 shadow-sm transition hover:scale-105"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={b.image}
                      alt={b.alt}
                      onError={() => setHiddenBadges((p) => ({ ...p, [b.id]: true }))}
                      className="h-full w-full object-contain"
                    />
                  </a>
                ) : (
                  <div
                    key={b.id}
                    className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-white p-1 shadow-sm"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={b.image}
                      alt={b.alt}
                      onError={() => setHiddenBadges((p) => ({ ...p, [b.id]: true }))}
                      className="h-full w-full object-contain"
                    />
                  </div>
                ),
              )}
              <span className="mx-1 hidden h-6 w-px bg-white/15 sm:inline-block" />
              {paymentBadges.map((p) => (
                <div
                  key={p.id}
                  className="flex h-10 w-12 items-center justify-center overflow-hidden rounded-xl bg-white p-1 shadow-sm"
                  title={p.alt}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image} alt={p.alt} className="h-full w-full object-contain" />
                </div>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-2">
            <h4 className="mb-3 flex items-center gap-1.5 text-xs font-black text-[#F0B849]">
              <span className="h-1.5 w-1.5 rotate-45 bg-[#F0B849]" /> دسترسی سریع
            </h4>
            <ul className="space-y-2 text-xs text-white/75">
              <li>
                <Link href="/about_us" className="transition hover:text-white">
                  درباره ما
                </Link>
              </li>
              <li>
                <Link href="/faq" className="transition hover:text-white">
                  سوالات متداول
                </Link>
              </li>
              <li>
                <Link href="/contact_us" className="transition hover:text-white">
                  تماس با ما
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setOpenRulesSidebar(true)}
                  className="cursor-pointer transition hover:text-white"
                >
                  قوانین و مقررات
                </button>
              </li>
            </ul>
          </div>

          {/* Login / Accounts */}
          <div className="md:col-span-2">
            <h4 className="mb-3 flex items-center gap-1.5 text-xs font-black text-[#F0B849]">
              <span className="h-1.5 w-1.5 rotate-45 bg-[#F0B849]" /> ورود / ثبت‌نام
            </h4>
            <ul className="space-y-2 text-xs text-white/75">
              <li>
                <a
                  href="https://panel.boomiro.com/admin/login"
                  target="_blank"
                  rel="noreferrer"
                  className="transition hover:text-white"
                >
                  ورود سر شاخه
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setShowLogin(true)}
                  className="cursor-pointer transition hover:text-white"
                >
                  ورود تورلیدر
                </button>
              </li>
              <li>
                <Link href="/host" className="transition hover:text-white">
                  ثبت اقامتگاه (بوم‌بان)
                </Link>
              </li>
            </ul>
          </div>

          {/* Events / Categories */}
          <div className="md:col-span-3">
            <h4 className="mb-3 flex items-center gap-1.5 text-xs font-black text-[#F0B849]">
              <span className="h-1.5 w-1.5 rotate-45 bg-[#F0B849]" /> رویدادها و دسته‌ها
            </h4>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs text-white/75">
              {events.length > 0 ? (
                events.map((c) => (
                  <li key={c.id || c.slug}>
                    <Link
                      href={`/blog?category=${encodeURIComponent(c.slug || '')}`}
                      className="line-clamp-1 transition hover:text-white"
                    >
                      {c.name}
                    </Link>
                  </li>
                ))
              ) : (
                <>
                  <li>
                    <Link href="/accommodations" className="hover:text-white">
                      روستا گردی
                    </Link>
                  </li>
                  <li>
                    <Link href="/tours" className="hover:text-white">
                      تورهای فعال
                    </Link>
                  </li>
                  <li>
                    <Link href="/blog" className="hover:text-white">
                      آداب و رسوم محلی
                    </Link>
                  </li>
                  <li>
                    <Link href="/boomigram" className="hover:text-white">
                      بومیگرام
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>

        {/* Hairline bottom bar */}
        <div className="flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-4 text-[11px] text-white/55 sm:flex-row">
          <span>تمامی حقوق این وب‌سایت متعلق به سامانه گردشگری بومیرو می‌باشد.</span>
          <span className="text-[#F0B849]/80">طراحی و توسعه • ایراکد</span>
        </div>
      </div>
    </footer>
  );
}
