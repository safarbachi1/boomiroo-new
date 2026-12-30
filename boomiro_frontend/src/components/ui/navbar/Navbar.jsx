'use client';

import Image from 'next/image';

import Icon from '@/components/ui/icon';
import Link from 'next/link';

import { usePathname } from 'next/navigation';
import { usePublicStore } from '@/app/store/publicStore';

import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '../shadcn/sheet';
import { Avatar, AvatarFallback, AvatarImage } from '../shadcn/avatar';
import { useEffect, useState } from 'react';
import { AccommodationsLandingSearchbar } from '../searchbar';
import { UserAvatar } from '../avatar';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { ProfileUserDashboard } from '@/components/layout/profileUser';
import { Auth } from '../auth';
import { MainSidebar } from '../sidebar';

// ITEMS FOR NAVBAR
const items = [
  {
    title: 'اقامتگاه',
    href: '/accommodations',
  },
  {
    title: 'تورها',
    href: '/tours',
  },
  {
    title: 'بلاگ',
    href: '/blog',
  },
];

function Navbar({ filtersData, profileWalletAmount, profileTabs, isInUserProfile }) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const pathname = usePathname();
  const isHome = pathname === '/';
  const searchbarVisiblePages = ['/accommodations'];
  const [openSidebar, setOpenSidebar] = useState(false);
  const setShowLogin = usePublicStore(state => state.setShowLogin);
  const isShowSearchInput = searchbarVisiblePages.includes(pathname);
  const userInfo = usePublicStore(state => state.userInfo);
  const accessToken = usePublicStore(state => state.accessToken);
  const isLargeScreen = useMediaQuery('only screen and (min-width: 768px)');

  useEffect(() => {
    const updateScrollProgress = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      setScrollProgress(progress);
    };

    updateScrollProgress();
    window.addEventListener('scroll', updateScrollProgress);
    return () => window.removeEventListener('scroll', updateScrollProgress);
  }, []);

  const isVisible = pathname === '/' || pathname === '/accommodations' ? true : scrollProgress <= 2;
  return (
    <nav
      className={`navbar pointer-events-auto py-[5px] transition-all duration-300 lg:py-[40px] ${isHome ? 'absolute top-0 right-0 left-0' : 'relative shadow-[0px_4px_40px_0px_rgba(0,0,0,0.08)]'} ${
        isVisible ? 'translate-y-0' : 'pointer-events-none -translate-y-60'
      } `}
    >
      <div className="flex-between w-[90%]">
        <div className="flex-between">
          <ul className="flex-start w-full gap-[16px]">
            <MainSidebar
              open={openSidebar}
              setOpen={setOpenSidebar}
              profileUserInfo={userInfo}
              profileWalletAmount={profileWalletAmount}
              profileTabs={profileTabs}
              isInUserProfile={isInUserProfile}
            />
            {accessToken && userInfo ? null : (
              <li className="hidden sm:block">
                <Auth />
              </li>
              // <li className="hidden sm:block">
              //   <Auth />
              // </li>
            )}

            {items.map((link, index) => (
              <li
                className={`text-body-md-sb hover:text-brand-primary hidden text-nowrap lg:block ${
                  isHome
                    ? 'text-white'
                    : pathname === link.href
                      ? 'text-brand-primary'
                      : 'text-txt-500'
                }`}
                key={index}
              >
                <Link href={link.href} prefetch>
                  {link.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        {isShowSearchInput ? (
          <AccommodationsLandingSearchbar
            label="نام شهر یا اقامتگاه"
            className="w-[200px] placeholder:truncate sm:w-[300px] md:w-[400px] lg:w-[300px] xl:w-[500px]"
            city={filtersData?.city}
            accommodation={filtersData?.accommodation}
          />
        ) : null}
        <div className="flex-center">
          <Link href={'/'} prefetch>
            {isHome ? (
              <Image
                src={'/assets/img/logo/logo2.png'}
                alt="boomiro logo"
                width="111"
                height="111"
                priority
                className="h-[49px] w-[49px] lg:h-[64px] lg:w-[64px]"
              />
            ) : (
              <Image
                src={'/assets/img/logo/logo.png'}
                alt="boomiro logo"
                width="111"
                height="111"
                priority
                className="h-[49px] w-[49px] lg:h-[64px] lg:w-[64px]"
              />
            )}
          </Link>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
