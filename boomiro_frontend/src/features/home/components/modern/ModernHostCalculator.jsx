'use client';

import { useState } from 'react';
import Link from 'next/link';

const toFa = (v) => String(v ?? '').replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
const fmtToman = (n) => `${toFa(Math.round(Number(n)).toLocaleString('en-US'))} تومان`;

export default function ModernHostCalculator() {
  const [regionMul, setRegionMul] = useState(1.25);
  const [baseRate, setBaseRate] = useState(2500000);
  const [nights, setNights] = useState(15);

  const monthly = Math.round(regionMul * baseRate * nights);
  const annual = monthly * 12;

  return (
    <div className="w-full rounded-[2rem] border border-[#D99B26]/35 bg-gradient-to-l from-[#FFFBEB] via-white to-[#E6F4F1] p-6 shadow-[0_12px_32px_-12px_rgba(15,61,62,0.16)] sm:p-9">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] px-3 py-1 text-xs font-extrabold text-[#A16207]">
            ویژه مالکان ویلا، کلبه و اقامتگاه بوم‌گردی
          </span>
          <h2 className="text-2xl font-black text-[#0F172A] sm:text-3xl">
            بوم‌بان شوید و <span className="text-[#146356]">درآمد پایدار</span> بسازید
          </h2>
          <p className="text-xs leading-7 text-slate-600 sm:text-sm">
            اقامتگاه خود را به‌صورت مرحله‌ای ثبت کنید و تقویم قیمت، رزروها و تسویه مالی را یکجا در
            پنل میزبان بومیرو مدیریت کنید.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/host"
              className="inline-flex items-center rounded-2xl bg-[#0F3D3E] px-6 py-3.5 text-xs font-black text-white shadow-lg transition hover:bg-[#062122] sm:text-sm"
            >
              شروع ثبت اقامتگاه ←
            </Link>
            <Link
              href="/accommodations/add"
              className="inline-flex items-center rounded-2xl border border-[#D99B26]/40 bg-[#FEF3C7] px-5 py-3.5 text-xs font-black text-[#A16207] transition hover:bg-[#D99B26] hover:text-[#062122] sm:text-sm"
            >
              افزودن سریع اقامتگاه
            </Link>
          </div>
        </div>

        <div className="space-y-4 rounded-3xl border border-[#E7E5E4] bg-white p-5 shadow-sm lg:col-span-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-500">منطقه</label>
              <select
                value={regionMul}
                onChange={(e) => setRegionMul(Number(e.target.value))}
                className="w-full rounded-xl border border-[#E7E5E4] bg-[#FAF8F5] px-3 py-2.5 text-xs font-extrabold text-[#0F172A] focus:outline-none"
              >
                <option value={1.25}>شمال (گیلان و مازندران)</option>
                <option value={1.1}>جنوب (قشم و هرمزگان)</option>
                <option value={1}>کویر و تاریخی (کرمان، یزد، کاشان)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-500">نرخ شبانه پایه</label>
              <select
                value={baseRate}
                onChange={(e) => setBaseRate(Number(e.target.value))}
                className="w-full rounded-xl border border-[#E7E5E4] bg-[#FAF8F5] px-3 py-2.5 text-xs font-extrabold text-[#0F172A] focus:outline-none"
              >
                <option value={2500000}>بوم‌گردی (۲.۵ میلیون)</option>
                <option value={3400000}>کلبه جنگلی (۳.۴ میلیون)</option>
                <option value={4200000}>ویلا استخردار (۴.۲ میلیون)</option>
              </select>
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
              <span className="text-slate-600">شب‌های رزرو در ماه</span>
              <span className="font-black text-[#0F3D3E] tabular-nums">{toFa(nights)} شب</span>
            </div>
            <input
              type="range"
              min={5}
              max={28}
              value={nights}
              onChange={(e) => setNights(Number(e.target.value))}
              className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[#E7E5E4] accent-[#0F3D3E]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-2xl bg-[#062122] p-4 text-center text-white">
            <div className="border-l border-white/15 pl-2">
              <span className="block text-[11px] text-white/70">درآمد ماهانه تخمینی</span>
              <span className="text-sm font-black text-[#F0B849] tabular-nums sm:text-base">
                {fmtToman(monthly)}
              </span>
            </div>
            <div>
              <span className="block text-[11px] text-white/70">درآمد سالانه تخمینی</span>
              <span className="text-sm font-black text-emerald-300 tabular-nums sm:text-base">
                {fmtToman(annual)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
