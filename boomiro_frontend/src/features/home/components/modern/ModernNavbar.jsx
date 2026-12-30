'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { usePublicStore } from '@/app/store/publicStore';
import { DeleteTokenUserCookie, getToken } from '@/lib/server/actions/cookies';
import { getLastReservedData } from '@/lib/server/actions/accommodations';
import { getUserProfile } from '@/lib/server/actions/profile';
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
  Wallet,
  CalendarCheck,
  MessageSquare,
  BarChart3,
  Building2,
  Camera,
  LogOut,
  Users,
  ChevronLeft,
} from 'lucide-react';

export default function ModernNavbar({ hasBanner = false }) {
  const router = useRouter();
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [addAccomLoading, setAddAccomLoading] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const setShowLogin = usePublicStore((s) => s.setShowLogin);
  const setOpenRulesSidebar = usePublicStore((s) => s.setOpenRulesSidebar);
  const userInfo = usePublicStore((s) => s.userInfo);
  const accessToken = usePublicStore((s) => s.accessToken);
  const isLoggedIn = Boolean(accessToken && userInfo);

  // Toggle body class so MuChat bubble hides cleanly while drawer is open
  useEffect(() => {
    if (drawerOpen) {
      document.body.classList.add('sidebar-open');
      document.body.style.overflow = 'hidden';
    } else {
      document.body.classList.remove('sidebar-open');
      document.body.style.overflow = '';
    }
    return () => {
      document.body.classList.remove('sidebar-open');
      document.body.style.overflow = '';
    };
  }, [drawerOpen]);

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
      toast.error('لطفا ابتدا وارد حساب کاربری خود شوید!');
      setShowLogin(true);
    }
  };

  const handleNavigateToCreateAccommodation = async () => {
    setAddAccomLoading(true);
    try {
      const token = await getToken();
      if (!token) {
        router.push('/');
        return;
      }
      const { getRes, getErr } = await getUserProfile(token);
      if (getRes) {
        if (getRes.user?.address && getRes.user?.national_code && getRes.user?.education_id) {
          const { lastRes, lastErr } = await getLastReservedData(token);
          if (lastRes) {
            setDrawerOpen(false);
            router.push(`/accommodations/add/${lastRes?.data?.id}`);
          } else if (lastErr) {
            toast.error(
              typeof lastErr.message === 'string'
                ? lastErr.message
                : JSON.stringify(lastErr.message),
            );
          }
        } else {
          toast.error('ابتدا پروفایل کاربری خود را تکمیل کنید');
          setDrawerOpen(false);
          router.push('/profile/user');
        }
      } else if (getErr) {
        toast.error(
          typeof getErr.message === 'string' ? getErr.message : JSON.stringify(getErr.message),
        );
      }
    } catch {
      toast.error('مشکلی در بارگذاری صفحه پیش آمده. لطفا دوباره امتحان کنید.');
    } finally {
      setAddAccomLoading(false);
    }
  };

  const handleRouteClick = (item, e) => {
    if (item.requiresAuth && !isLoggedIn) {
      e.preventDefault();
      toast.error('لطفا ابتدا وارد حساب کاربری خود شوید!');
      setDrawerOpen(false);
      setShowLogin(true);
      return;
    }
    if (item.href === '/accommodations/add') {
      e.preventDefault();
      handleNavigateToCreateAccommodation();
      return;
    }
    setDrawerOpen(false);
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await DeleteTokenUserCookie();
    } catch {
      toast.error('مشکلی در خروج از حساب پیش آمده');
    } finally {
      setIsLoggingOut(false);
      window.location.href = '/';
    }
  };

  const userInitial =
    userInfo?.name?.[0] || userInfo?.first_name?.[0] || userInfo?.mobile?.[0] || '';

  const menuGroups = [
    {
      label: 'دسترسی سریع',
      items: [
        { title: 'صفحه اصلی', href: '/', icon: Home },
        { title: 'کیف پول', href: '/profile/user/wallet', icon: Wallet, requiresAuth: true },
        {
          title: 'مدیریت رزروها',
          href: '/profile/user/manage_reservation',
          icon: CalendarCheck,
          requiresAuth: true,
        },
        {
          title: 'علاقه‌مندی‌ها',
          href: '/profile/user/favorites',
          icon: Heart,
          requiresAuth: true,
        },
        { title: 'نظرات', href: '/profile/user/comments', icon: MessageSquare, requiresAuth: true },
        {
          title: 'گفتگوهای من',
          href: '/profile/user/chats',
          icon: MessageSquare,
          requiresAuth: true,
        },
        { title: 'آمارها', href: '/profile/host/stats', icon: BarChart3, requiresAuth: true },
      ],
    },
    {
      label: 'کاوش در بومیرو',
      items: [
        { title: 'اقامتگاه‌ها', href: '/accommodations', icon: Building2 },
        { title: 'تورها', href: '/tours', icon: Users },
        { title: 'بومیگرام', href: '/boomigram', icon: Camera },
        { title: 'بلاگ', href: '/blog', icon: Newspaper },
      ],
    },
    {
      label: 'میزبانی و پشتیبانی',
      items: [
        { title: 'بومبان شو', href: '/host', icon: Compass, highlight: true },
        {
          title: 'ثبت اقامتگاه',
          href: '/accommodations/add',
          icon: Plus,
          requiresAuth: true,
          highlight: true,
        },
        { title: 'درباره ما', href: '/about_us', icon: Info },
        { title: 'تماس با ما', href: '/contact_us', icon: Phone },
        { title: 'سوالات متداول', href: '/faq', icon: HelpCircle },
      ],
    },
  ];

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
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/img/logo/logo-white.png"
                  alt="بومیرو"
                  className="h-7 w-7 object-contain"
                />
              </div>
              <div className="hidden flex-col sm:flex">
                <span className="text-lg leading-none font-black text-white">بومیرو</span>
                <span className="mt-0.5 text-[10px] font-semibold text-[#F0B849]">
                  مثل خونه خودت
                </span>
              </div>
            </Link>
          </div>

          {/* Center: White Pill Search Bar */}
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

          {/* Left: Actions */}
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

      {/* Slide-out Right Drawer — Full Parity with Classic MainSidebar */}
      {drawerOpen ? (
        <div id="modern-sidebar-drawer" className="fixed inset-0 z-[2147483500]">
          <div
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-[#062122]/65 backdrop-blur-sm transition-opacity"
          />
          <aside className="absolute top-0 right-0 bottom-0 flex w-[310px] flex-col bg-[#FAF8F5] shadow-2xl sm:w-[340px]">
            {/* Profile Header */}
            <div className="relative shrink-0 bg-gradient-to-l from-[#0F3D3E] via-[#0B2E2F] to-[#062122] p-5 text-white">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="بستن منو"
                className="absolute top-4 left-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-3.5">
                <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border-2 border-[#F0B849]/70 bg-[#D99B26]/20 text-lg font-black text-[#F0B849]">
                  {isLoggedIn && userInitial ? userInitial : <User className="h-6 w-6" />}
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-black text-white">
                    {isLoggedIn
                      ? userInfo?.name || userInfo?.first_name || 'کاربر بومیرو'
                      : 'بومیرو'}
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
                      className="mt-1.5 inline-flex cursor-pointer items-center gap-1 rounded-xl bg-gradient-to-l from-[#F0B849] to-[#D99B26] px-3.5 py-1.5 text-xs font-black text-[#062122] shadow transition hover:brightness-105"
                    >
                      ورود / ثبت‌نام
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Scrollable Interactive Menu Groups */}
            <nav className="modern-h-scroll flex-1 space-y-4 overflow-y-auto p-3.5">
              {menuGroups.map((group) => (
                <div key={group.label}>
                  <div className="mb-1.5 px-2 text-[11px] font-extrabold text-[#146356]">
                    {group.label}
                  </div>
                  <div className="space-y-1 rounded-2xl border border-[#E7E5E4] bg-white p-1.5 shadow-sm">
                    {group.items.map((item) => {
                      const IconComp = item.icon;
                      const isActive = pathname === item.href;
                      const isLoading = item.href === '/accommodations/add' && addAccomLoading;

                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={(e) => handleRouteClick(item, e)}
                          className={`group flex items-center justify-between rounded-xl px-2.5 py-2 text-xs font-bold transition ${
                            isActive
                              ? 'bg-[#0F3D3E] text-white'
                              : item.highlight
                                ? 'bg-[#FFFBEB] text-[#062122] hover:bg-[#FEF3C7]'
                                : 'text-[#0F172A] hover:bg-[#E6F4F1] hover:text-[#0F3D3E]'
                          } ${isLoading ? 'pointer-events-none opacity-60' : ''}`}
                        >
                          <span className="flex items-center gap-2.5">
                            <span
                              className={`flex h-8 w-8 items-center justify-center rounded-xl transition ${
                                isActive
                                  ? 'bg-white/15 text-[#F0B849]'
                                  : item.highlight
                                    ? 'bg-[#D99B26]/20 text-[#C4841D]'
                                    : 'bg-[#FAF8F5] text-[#146356] group-hover:bg-white'
                              }`}
                            >
                              <IconComp className="h-4 w-4" />
                            </span>
                            <span>{item.title}</span>
                          </span>
                          <ChevronLeft
                            className={`h-3.5 w-3.5 opacity-40 transition group-hover:-translate-x-0.5 group-hover:opacity-100 ${
                              isActive ? 'text-white opacity-90' : ''
                            }`}
                          />
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* Rules & Logout */}
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    setOpenRulesSidebar(true);
                  }}
                  className="flex w-full cursor-pointer items-center justify-between rounded-2xl border border-[#E7E5E4] bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 shadow-sm transition hover:border-[#0F3D3E]/30 hover:bg-[#E6F4F1] hover:text-[#0F3D3E]"
                >
                  <span className="flex items-center gap-2.5">
                    <ShieldCheck className="h-4 w-4 text-[#146356]" />
                    <span>قوانین و مقررات</span>
                  </span>
                  <ChevronLeft className="h-3.5 w-3.5 opacity-40" />
                </button>

                {isLoggedIn ? (
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-black text-rose-600 transition hover:bg-rose-100"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>{isLoggingOut ? 'در حال خروج...' : 'خروج از حساب کاربری'}</span>
                  </button>
                ) : null}
              </div>
            </nav>
          </aside>
        </div>
      ) : null}
    </>
  );
}
