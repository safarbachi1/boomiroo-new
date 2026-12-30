'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { usePublicStore } from '@/app/store/publicStore';
import {
  Menu,
  User,
  Search,
  Map,
  Gem,
  Home,
  Heart,
  X,
  Compass,
  Newspaper,
  HelpCircle,
  Info,
  Phone,
  ShieldCheck,
  Plus,
} from 'lucide-react';

export default function ModernNavbar({ hasBanner = false }) {
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [query, setQuery] = useState('');

  const setShowLogin = usePublicStore((s) => s.setShowLogin);
  const setOpenRulesSidebar = usePublicStore((s) => s.setOpenRulesSidebar);
  const userInfo = usePublicStore((s) => s.userInfo);
  const accessToken = usePublicStore((s) => s.accessToken);
  const isLoggedIn = Boolean(accessToken && userInfo);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/accommodations?text=${encodeURIComponent(trimmed)}`);
    } else {
      router.push('/accommodations');
    }
  };

  const handleFavClick = () => {
    if (isLoggedIn) {
      router.push('/profile/user/favorites');
    } else {
      setShowLogin(true);
    }
  };

  const userInitial =
    userInfo?.name?.[0] || userInfo?.first_name?.[0] || userInfo?.mobile?.[0] || '';

  return (
    <>
      <header
        className={`fixed inset-x-0 z-50 border-b border-white/10 bg-[#0B2627]/95 backdrop-blur-xl ${
          hasBanner ? 'top-[60px]' : 'top-0'
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8">
          {/* Right: Menu + Avatar pill & Logo */}
          <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="باز کردن منو"
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/10 py-1.5 pr-3 pl-2 text-white transition hover:bg-white/20"
            >
              <Menu className="h-5 w-5" />
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#F0B849]/50 bg-[#D99B26]/25 text-xs font-black text-[#F0B849]">
                {isLoggedIn && userInitial ? userInitial : <User className="h-4 w-4" />}
              </span>
            </button>

            <Link href="/" className="group flex items-center gap-2 text-right">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#F0B849]/55 bg-gradient-to-br from-[#146356] to-[#062122] shadow-md transition-transform group-hover:scale-105">
                <svg className="h-6 w-6" viewBox="0 0 36 36" fill="none">
                  <path
                    d="M18 32C18 32 7 23.5 7 14.2C7 9.6 10.6 6.2 14.8 6.2C16.7 6.2 17.6 7.2 18 8C18.4 7.2 19.3 6.2 21.2 6.2C25.4 6.2 29 9.6 29 14.2C29 23.5 18 32 18 32Z"
                    fill="#146356"
                    fillOpacity="0.65"
                    stroke="#F0B849"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M18 11.5C20.8 11.5 22.8 13.5 22.8 16.3C22.8 19.1 20.5 21 18 21C15.5 21 13.8 19.2 13.8 16.6C13.8 13.8 15.6 11.5 18 11.5Z"
                    fill="#D99B26"
                  />
                </svg>
              </div>
              <div className="hidden flex-col sm:flex">
                <span className="text-lg leading-none font-black text-white">بومیرو</span>
                <span className="mt-0.5 text-[10px] font-semibold text-[#F0B849]">
                  بوم‌گردی و ویلا
                </span>
              </div>
            </Link>
          </div>

          {/* Center: White Pill Search Bar with Golden Button */}
          <form onSubmit={handleSearch} className="mx-1 max-w-md flex-1">
            <div className="relative flex items-center rounded-full border border-white/30 bg-white shadow-inner transition focus-within:ring-2 focus-within:ring-[#F0B849]/60">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="میخوای کجا بری؟ (ماسال، کرمان، قشم...)"
                className="w-full bg-transparent px-4 py-2 text-xs font-bold text-[#0F172A] placeholder-slate-400 focus:outline-none sm:text-sm"
              />
              <button
                type="submit"
                aria-label="جستجو"
                className="m-1 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#D99B26] text-[#062122] transition hover:bg-[#F0B849]"
              >
                <Search className="h-4 w-4" strokeWidth={2.5} />
              </button>
            </div>
          </form>

          {/* Left: Map, Upgrade, Become a Host CTA, Favorites */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Link
              href="/accommodations"
              className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-2 text-xs font-bold whitespace-nowrap text-white transition hover:bg-white/20 lg:inline-flex"
            >
              <Map className="h-3.5 w-3.5 text-sky-300" />
              <span>جستجو روی نقشه</span>
            </Link>

            <Link
              href="/host"
              className="hidden items-center gap-1.5 rounded-full border border-[#F0B849]/40 bg-white/10 px-3 py-2 text-xs font-extrabold whitespace-nowrap text-[#F0B849] transition hover:bg-white/20 xl:inline-flex"
            >
              <Gem className="h-3.5 w-3.5" />
              <span>ارتقا و تبلیغ</span>
            </Link>

            <Link
              href="/host"
              className="hidden items-center gap-1.5 rounded-full bg-gradient-to-l from-[#F0B849] to-[#D99B26] px-3.5 py-2 text-xs font-black whitespace-nowrap text-[#062122] shadow-[0_8px_22px_-6px_rgba(217,155,38,0.55)] transition hover:brightness-105 md:inline-flex"
            >
              <Home className="h-3.5 w-3.5" />
              <span>بوم‌بان شوید</span>
            </Link>

            <button
              type="button"
              onClick={handleFavClick}
              title="علاقه‌مندی‌ها"
              aria-label="علاقه‌مندی‌ها"
              className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white/20"
            >
              <Heart className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Slide-out Right Drawer */}
      {drawerOpen ? (
        <div className="fixed inset-0 z-[90]">
          <div
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-[#062122]/65 backdrop-blur-sm"
          />
          <aside className="absolute top-0 right-0 bottom-0 flex w-[300px] flex-col justify-between overflow-y-auto bg-white shadow-2xl sm:w-[325px]">
            <div>
              <div className="relative bg-gradient-to-l from-[#0F3D3E] to-[#062122] p-5 text-white">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="بستن منو"
                  className="absolute top-4 left-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
                >
                  <X className="h-4 w-4" />
                </button>
                <div className="mt-1 flex items-center gap-3.5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#F0B849] bg-[#D99B26]/20 text-lg font-black text-[#F0B849]">
                    {isLoggedIn && userInitial ? userInitial : <User className="h-6 w-6" />}
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-white/75">
                      {isLoggedIn
                        ? userInfo?.name || userInfo?.first_name || 'کاربر بومیرو'
                        : 'خوش آمدید به بومیرو'}
                    </div>
                    {isLoggedIn ? (
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        <Link
                          href="/profile/user"
                          onClick={() => setDrawerOpen(false)}
                          className="rounded-xl bg-[#D99B26] px-3 py-1 text-[11px] font-black text-[#062122]"
                        >
                          پنل کاربری
                        </Link>
                        {Number(userInfo?.type) > 0 ? (
                          <Link
                            href="/profile/host"
                            onClick={() => setDrawerOpen(false)}
                            className="rounded-xl bg-white/15 px-3 py-1 text-[11px] font-bold text-white"
                          >
                            پنل میزبان
                          </Link>
                        ) : null}
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setDrawerOpen(false);
                          setShowLogin(true);
                        }}
                        className="mt-1.5 cursor-pointer rounded-xl bg-[#D99B26] px-3.5 py-1.5 text-xs font-black text-[#062122] transition hover:bg-[#F0B849]"
                      >
                        ورود / ثبت‌نام
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <nav className="space-y-1 p-3 text-xs font-bold text-[#0F172A] sm:text-[13px]">
                <Link
                  href="/"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 hover:bg-[#E6F4F1] hover:text-[#0F3D3E]"
                >
                  <Home className="h-4 w-4 text-[#146356]" />
                  <span>صفحه اصلی</span>
                </Link>
                <Link
                  href="/accommodations"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 hover:bg-[#E6F4F1] hover:text-[#0F3D3E]"
                >
                  <Map className="h-4 w-4 text-[#146356]" />
                  <span>اقامتگاه‌ها و جستجو روی نقشه</span>
                </Link>
                <Link
                  href="/tours"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 hover:bg-[#E6F4F1] hover:text-[#0F3D3E]"
                >
                  <Compass className="h-4 w-4 text-[#146356]" />
                  <span>تورهای فعال</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    handleFavClick();
                  }}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-right hover:bg-[#E6F4F1] hover:text-[#0F3D3E]"
                >
                  <Heart className="h-4 w-4 text-rose-500" />
                  <span>علاقه‌مندی‌ها</span>
                </button>
                <Link
                  href="/host"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-3 rounded-xl bg-[#FFFBEB] px-3.5 py-2.5 font-black text-[#062122] hover:bg-[#FEF3C7]"
                >
                  <Plus className="h-4 w-4 text-[#C4841D]" />
                  <span>بوم‌بان شوید (ثبت اقامتگاه)</span>
                </Link>
                <Link
                  href="/blog"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 hover:bg-[#E6F4F1] hover:text-[#0F3D3E]"
                >
                  <Newspaper className="h-4 w-4 text-[#146356]" />
                  <span>مجله بومیرو</span>
                </Link>
                <div className="my-2 border-t border-[#E7E5E4]" />
                <Link
                  href="/faq"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3.5 py-2 text-slate-600 hover:bg-[#FAF8F5]"
                >
                  <HelpCircle className="h-4 w-4" />
                  <span>سوالات متداول</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    setOpenRulesSidebar(true);
                  }}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2 text-right text-slate-600 hover:bg-[#FAF8F5]"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>قوانین و مقررات</span>
                </button>
                <Link
                  href="/about_us"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3.5 py-2 text-slate-600 hover:bg-[#FAF8F5]"
                >
                  <Info className="h-4 w-4" />
                  <span>درباره ما</span>
                </Link>
                <Link
                  href="/contact_us"
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3.5 py-2 text-slate-600 hover:bg-[#FAF8F5]"
                >
                  <Phone className="h-4 w-4" />
                  <span>تماس با پشتیبانی</span>
                </Link>
              </nav>
            </div>

            <div className="flex items-center justify-between border-t border-[#E7E5E4] bg-[#FAF8F5] p-4 text-[11px] text-slate-500">
              <span className="font-extrabold text-[#0F3D3E]">بومیرو — تم مدرن</span>
              <span>پشتیبانی ۲۴ ساعته</span>
            </div>
          </aside>
        </div>
      ) : null}
    </>
  );
}
