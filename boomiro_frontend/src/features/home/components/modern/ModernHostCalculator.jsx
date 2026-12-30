'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, BadgeCheck, CalendarCheck, Home, ShieldCheck } from 'lucide-react';

const toFa = (v) => String(v ?? '').replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
const fmtToman = (n) => `${toFa(Math.round(Number(n)).toLocaleString('en-US'))} تومان`;

export default function ModernHostCalculator() {
  const [regionMul, setRegionMul] = useState(1.25);
  const [baseRate, setBaseRate] = useState(2500000);
  const [nights, setNights] = useState(15);

  const monthly = Math.round(regionMul * baseRate * nights);
  const annual = monthly * 12;

  return (
    <div className="relative w-full overflow-hidden rounded-[2rem] border border-[#D99B26]/30 shadow-[0_20px_50px_-16px_rgba(6,33,34,0.32)]">
      {/* Authentic Rural Iranian Boomgardi Background Photograph */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/assets/img/host/host-banner.webp"
        alt="اقامتگاه بوم‌گردی سنتی در شمال ایران"
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      {/* Warm cinematic emerald-dark gradient scrim (keeps cottage lanterns glowing warmly on the left & right text razor sharp) */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-l from-[#062122]/90 via-[#0A2F2F]/70 to-[#062122]/45" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(520px circle at 18% 82%, rgba(240,184,73,0.22), transparent 65%)',
        }}
      />

      <div className="relative z-10 grid grid-cols-1 items-center gap-7 p-6 sm:p-8 lg:grid-cols-12 lg:gap-8 lg:p-10">
        {/* Right column: Rural Hosting Value Proposition */}
        <div className="space-y-4 text-white lg:col-span-6">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F0B849]/45 bg-[#062122]/55 px-3.5 py-1 text-xs font-extrabold text-[#FDE68A] backdrop-blur-md">
            <Home className="h-3.5 w-3.5" />
            ویژه مالکان ویلا، کلبه و اقامتگاه بوم‌گردی
          </span>

          <h2
            className="text-2xl leading-[1.35] font-black text-white sm:text-3xl lg:text-[34px]"
            style={{ textShadow: '0 2px 14px rgba(6,33,34,0.65)' }}
          >
            بوم‌بان شوید و <span className="text-[#F0B849]">درآمد پایدار</span> بسازید
          </h2>

          <p className="max-w-lg text-sm leading-7 text-white/90">
            اقامتگاه روستایی، کلبه جنگلی یا خانه بومی خود را به‌صورت مرحله‌ای ثبت کنید و تقویم قیمت،
            رزروها و تسویه مالی را یکجا در پنل میزبان بومیرو مدیریت کنید.
          </p>

          {/* Compact real feature pills */}
          <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11px] font-bold text-white/95">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 backdrop-blur-md">
              <BadgeCheck className="h-3.5 w-3.5 text-[#F0B849]" /> ثبت‌نام سریع و رایگان
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 backdrop-blur-md">
              <CalendarCheck className="h-3.5 w-3.5 text-[#5EEAD4]" /> مدیریت آسان تقویم
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 backdrop-blur-md">
              <ShieldCheck className="h-3.5 w-3.5 text-[#5EEAD4]" /> تسویه امن و منظم
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/host"
              className="inline-flex items-center gap-2 rounded-2xl bg-[#F0B849] px-6 py-3 text-sm font-black text-[#062122] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#fbbf24]"
            >
              <span>شروع ثبت اقامتگاه</span>
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <Link
              href="/accommodations/add"
              className="inline-flex items-center gap-1.5 rounded-2xl border border-white/35 bg-white/15 px-5 py-3 text-sm font-extrabold text-white backdrop-blur-md transition hover:bg-white/25"
            >
              افزودن سریع اقامتگاه
            </Link>
          </div>
        </div>

        {/* Left column: Frosted Glass Income Calculator */}
        <div className="space-y-4 rounded-3xl border border-white/60 bg-white/90 p-5 shadow-[0_24px_50px_-14px_rgba(6,33,34,0.45)] backdrop-blur-xl sm:p-6 lg:col-span-6">
          <div className="flex items-center justify-between border-b border-[#E7E5E4] pb-3">
            <span className="text-sm font-black text-[#0F172A]">محاسبه‌گر تخمینی درآمد</span>
            <span className="rounded-full bg-[#E6F4F1] px-2.5 py-0.5 text-[10px] font-extrabold text-[#0F3D3E]">
              بر اساس میانگین فصل
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="block space-y-1">
              <span className="text-xs font-extrabold text-slate-700">منطقه</span>
              <select
                value={regionMul}
                onChange={(e) => setRegionMul(Number(e.target.value))}
                className="w-full rounded-xl border border-[#D6D3D1] bg-white px-3 py-2.5 text-sm font-bold text-[#0F172A] outline-none focus:border-[#0F3D3E]"
              >
                <option value={1.25}>شمال (گیلان و مازندران)</option>
                <option value={1.15}>جزایر و جنوب کشور</option>
                <option value={1.0}>مناطق کویری و مرکزی</option>
                <option value={0.95}>سایر استان‌ها</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-extrabold text-slate-700">نرخ شبانه پایه</span>
              <select
                value={baseRate}
                onChange={(e) => setBaseRate(Number(e.target.value))}
                className="w-full rounded-xl border border-[#D6D3D1] bg-white px-3 py-2.5 text-sm font-bold text-[#0F172A] outline-none focus:border-[#0F3D3E]"
              >
                <option value={2500000}>بوم‌گردی (۲.۵ میلیون)</option>
                <option value={4500000}>کلبه / سوئیت (۴.۵ میلیون)</option>
                <option value={7500000}>ویلای استخردار (۷.۵ میلیون)</option>
              </select>
            </label>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-extrabold text-slate-700">
              <span>شب‌های رزرو در ماه</span>
              <span className="rounded-lg bg-[#E6F4F1] px-2 py-0.5 text-[#0F3D3E] tabular-nums">
                {toFa(nights)} شب
              </span>
            </div>
            <input
              type="range"
              min={5}
              max={28}
              value={nights}
              onChange={(e) => setNights(Number(e.target.value))}
              className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[#D6D3D1] accent-[#0F3D3E]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-2xl bg-gradient-to-l from-[#062122] to-[#0F3D3E] p-4 text-center text-white shadow-inner">
            <div className="border-l border-white/15 pl-2">
              <span className="block text-[11px] text-white/75">درآمد ماهانه تخمینی</span>
              <span className="mt-0.5 block text-sm font-black text-[#F0B849] tabular-nums sm:text-base">
                {fmtToman(monthly)}
              </span>
            </div>
            <div>
              <span className="block text-[11px] text-white/75">درآمد سالانه تخمینی</span>
              <span className="mt-0.5 block text-sm font-black text-emerald-300 tabular-nums sm:text-base">
                {fmtToman(annual)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
