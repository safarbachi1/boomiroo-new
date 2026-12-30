'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import {
  Building2,
  Camera,
  Compass,
  Headphones,
  Instagram,
  PlusCircle,
} from 'lucide-react';
import { usePublicStore } from '@/app/store/publicStore';

const trustBadges = [
  { id: 1, image: '/assets/img/logo/einamad1.jpg', alt: 'میراث فرهنگی' },
  {
    id: 2,
    href: 'https://trustseal.enamad.ir/?id=350675&Code=GjNxk3462rEzLfH9E8nL',
    image: 'https://trustseal.enamad.ir/logo.aspx?id=350675&Code=GjNxk3462rEzLfH9E8nL',
    alt: 'اینماد',
  },
  { id: 3, image: '/assets/img/logo/einamad4.png', alt: 'نشان اعتماد' },
  {
    id: 4,
    href: 'https://logo.samandehi.ir/Verify.aspx?id=348522&p=xlaoaodsmcsidshwuiwkuiwk',
    image: 'https://logo.samandehi.ir/logo.aspx?id=348522&p=qftishwlaqgwujynodrfodrf',
    alt: 'ساماندهی',
  },
];

const paymentBadges = [
  { id: 1, image: '/assets/img/payment/sep.png', alt: 'سپ' },
  { id: 2, image: '/assets/img/payment/behpardakht.jpeg', alt: 'به‌پرداخت ملت' },
  { id: 3, image: '/assets/img/payment/sadad.jpg', alt: 'سداد' },
];

const quickRegionLinks = [
  { label: 'اقامتگاه شمال', href: '/accommodations?text=' + encodeURIComponent('شمال') },
  { label: 'بوم‌گردی گیلان', href: '/accommodations?text=' + encodeURIComponent('گیلان') },
  { label: 'اقامتگاه مازندران', href: '/accommodations?text=' + encodeURIComponent('مازندران') },
  { label: 'اقامتگاه گلستان', href: '/accommodations?text=' + encodeURIComponent('گلستان') },
  { label: 'اقامتگاه ماسال', href: '/accommodations?text=' + encodeURIComponent('ماسال') },
  { label: 'اقامتگاه جنوب', href: '/accommodations?text=' + encodeURIComponent('جنوب') },
  { label: 'اقامتگاه بوشهر', href: '/accommodations?text=' + encodeURIComponent('بوشهر') },
  { label: 'اقامتگاه قشم', href: '/accommodations?text=' + encodeURIComponent('قشم') },
  { label: 'بوم‌گردی کرمان', href: '/accommodations?text=' + encodeURIComponent('کرمان') },
  { label: 'بوم‌گردی یزد', href: '/accommodations?text=' + encodeURIComponent('یزد') },
  { label: 'بوم‌گردی اصفهان', href: '/accommodations?text=' + encodeURIComponent('اصفهان') },
  { label: 'اقامتگاه شیراز', href: '/accommodations?text=' + encodeURIComponent('شیراز') },
  { label: 'اقامتگاه رامسر', href: '/accommodations?text=' + encodeURIComponent('رامسر') },
  { label: 'بوم‌گردی مشهد', href: '/accommodations?text=' + encodeURIComponent('مشهد') },
  { label: 'تورهای بومیرو', href: '/tours' },
];

function TrustBadgeCard({ badge, hidden, onHide }) {
  const imgRef = useRef(null);

  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth === 0) {
      onHide(badge.id);
    }
  }, [badge.id, onHide]);

  if (hidden) return null;

  const content = (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      ref={imgRef}
      src={badge.image}
      alt={badge.alt}
      loading="lazy"
      onError={() => onHide(badge.id)}
      className="h-full w-full object-contain"
    />
  );

  const className =
    'flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border border-[#E5E7EB]/80 bg-white p-2 shadow-sm transition hover:scale-[1.03] hover:shadow-md sm:h-24 sm:w-24';

  return badge.href ? (
    <a href={badge.href} target="_blank" rel="noreferrer" className={className} title={badge.alt}>
      {content}
    </a>
  ) : (
    <div className={className} title={badge.alt}>
      {content}
    </div>
  );
}

export default function ModernFooter() {
  const setOpenRulesSidebar = usePublicStore((s) => s.setOpenRulesSidebar);
  const setShowLogin = usePublicStore((s) => s.setShowLogin);
  const [hiddenBadges, setHiddenBadges] = useState({});

  const hideBadge = (id) => {
    setHiddenBadges((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  return (
    <footer className="relative mt-8 w-full border-t border-[#E5E7EB] bg-[#F1F1F1] text-[#2D3748]">
      <div className="mx-auto max-w-7xl px-4 pt-10 pb-8 sm:px-6 lg:px-8">
        {/* Top Row — 4 balanced columns */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-12">
          {/* Column 1: Access Links (2 sub-columns) */}
          <div className="lg:col-span-4">
            <h4 className="mb-4 text-center text-sm font-extrabold text-[#1F2937] sm:text-right">
              لینک‌های دسترسی
            </h4>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-center text-xs font-medium text-[#374151] sm:text-right sm:text-[13px]">
              <Link href="/about_us" className="transition hover:text-[#0F766E]">
                درباره ما
              </Link>
              <Link href="/host" className="transition hover:text-[#0F766E]">
                بوم‌بان شو
              </Link>
              <Link href="/faq" className="transition hover:text-[#0F766E]">
                سوالات متداول
              </Link>
              <a
                href="https://panel.boomiro.com/admin/login"
                target="_blank"
                rel="noreferrer"
                className="transition hover:text-[#0F766E]"
              >
                ورود سر شاخه
              </a>
              <Link href="/contact_us" className="transition hover:text-[#0F766E]">
                تماس با ما
              </Link>
              <button
                type="button"
                onClick={() => setShowLogin(true)}
                className="cursor-pointer text-center transition hover:text-[#0F766E] sm:text-right"
              >
                ورود تورلیدر
              </button>
              <button
                type="button"
                onClick={() => setOpenRulesSidebar(true)}
                className="cursor-pointer text-center transition hover:text-[#0F766E] sm:text-right"
              >
                قوانین و مقررات
              </button>
              <Link href="/blog" className="transition hover:text-[#0F766E]">
                مجله بومیرو
              </Link>
            </div>
          </div>

          {/* Column 2: Quick Services (2x2 dark pill cards) */}
          <div className="lg:col-span-3">
            <h4 className="mb-4 text-center text-sm font-extrabold text-[#1F2937]">
              خدمات بومیرو
            </h4>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/accommodations"
                className="flex items-center justify-center gap-1.5 rounded-xl bg-[#1F2937] px-3 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#0F766E]"
              >
                <Building2 className="h-3.5 w-3.5 shrink-0 text-[#5EEAD4]" />
                <span>اقامتگاه‌ها</span>
              </Link>
              <Link
                href="/tours"
                className="flex items-center justify-center gap-1.5 rounded-xl bg-[#1F2937] px-3 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#0F766E]"
              >
                <Compass className="h-3.5 w-3.5 shrink-0 text-[#5EEAD4]" />
                <span>تورهای فعال</span>
              </Link>
              <Link
                href="/boomigram"
                className="flex items-center justify-center gap-1.5 rounded-xl bg-[#1F2937] px-3 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#0F766E]"
              >
                <Camera className="h-3.5 w-3.5 shrink-0 text-[#5EEAD4]" />
                <span>بومیگرام</span>
              </Link>
              <Link
                href="/accommodations/add"
                className="flex items-center justify-center gap-1.5 rounded-xl bg-[#1F2937] px-3 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#0F766E]"
              >
                <PlusCircle className="h-3.5 w-3.5 shrink-0 text-[#F0B849]" />
                <span>ثبت اقامتگاه</span>
              </Link>
            </div>
          </div>

          {/* Column 3: Social / Support (no fake follower counts) */}
          <div className="lg:col-span-2">
            <h4 className="mb-4 text-center text-sm font-extrabold text-[#1F2937]">
              با ما همراه شوید
            </h4>
            <div className="flex flex-col gap-2.5">
              <a
                href="https://www.instagram.com/boomiro_official"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#833AB4] via-[#FD1D1D] to-[#F77737] px-3 py-2.5 text-xs font-bold text-white shadow-sm transition hover:opacity-95"
              >
                <Instagram className="h-4 w-4 shrink-0" />
                <span>اینستاگرام بومیرو</span>
              </a>
              <Link
                href="/contact_us"
                className="flex items-center justify-center gap-2 rounded-xl bg-[#129B98] px-3 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#0F766E]"
              >
                <Headphones className="h-4 w-4 shrink-0" />
                <span>ارتباط با پشتیبانی</span>
              </Link>
            </div>
          </div>

          {/* Column 4: Trust Seals 2x2 grid */}
          <div className="flex flex-col items-center lg:col-span-3">
            <h4 className="mb-4 text-center text-sm font-extrabold text-[#1F2937]">
              با خیال راحت به بومیرو اعتماد کنید
            </h4>
            <div className="grid grid-cols-2 gap-3">
              {trustBadges.map((badge) => (
                <TrustBadgeCard
                  key={badge.id}
                  badge={badge}
                  hidden={Boolean(hiddenBadges[badge.id])}
                  onHide={hideBadge}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Middle Row — Quick destination pills grid */}
        <div className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          {quickRegionLinks.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="truncate rounded-full border border-[#E5E7EB]/80 bg-white px-3.5 py-2 text-center text-xs font-medium text-[#374151] shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition hover:border-[#129B98]/50 hover:text-[#0F766E]"
            >
              {item.label}
            </Link>
          ))}
        </div>

        {/* Subtle Payment Badges strip */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 border-t border-[#E2E4E7] pt-5 sm:justify-between">
          <div className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/img/logo/logo.png"
              alt="بومیرو"
              className="h-7 w-auto object-contain"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <span className="text-xs font-bold text-[#4B5563]">
              سامانه گردشگری بومیرو — مثل خونه خودت
            </span>
          </div>
          <div className="flex items-center gap-2">
            {paymentBadges.map((p) => (
              <div
                key={p.id}
                className="flex h-8 w-12 items-center justify-center overflow-hidden rounded-lg border border-[#E5E7EB] bg-white p-1"
                title={p.alt}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.image} alt={p.alt} className="h-full w-full object-contain" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="w-full bg-[#CFCFCF] px-4 py-3.5 text-center text-xs font-medium text-[#374151]">
        تمامی حقوق این وب‌سایت متعلق به سامانه گردشگری بومیرو می‌باشد.
      </div>
    </footer>
  );
}
