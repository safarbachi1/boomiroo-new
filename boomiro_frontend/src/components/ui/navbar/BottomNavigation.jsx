'use client';

import { BuildingIcon, HomeThreeIcon, PeopleIcon, ShapesIcon, SwitchIcon } from '@/icons';
import Link from 'next/link';
import Icon from '../icon';
import { usePathname } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import { usePublicStore } from '@/app/store/publicStore';

function BottomNavigation() {
  const pathname = usePathname();
  const [scrollProgress, setScrollProgress] = useState(0);
  const [lastVisited, setLastVisited] = useState('');
  const accessToken = usePublicStore(state => state.accessToken);
  const userInfo = usePublicStore(state => state.userInfo);
  const setShowLogin = usePublicStore(state => state.setShowLogin);

  const items = [
    { title: 'صفحه اصلی', icon: HomeThreeIcon, href: '/' },
    { title: 'اقامتگاه', icon: BuildingIcon, href: '/accommodations' },
    { title: 'تور ها', icon: PeopleIcon, href: '/tours' },
    { title: 'پنل کاربری', icon: ShapesIcon, href: '/profile/user' },
  ];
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

  useEffect(() => {
    const cookieString = document.cookie;
    const match = cookieString.match(/(?:^|;\s*)lastVisited=([^;]*)/);
    const encoded = match?.[1];
    const decoded = encoded ? decodeURIComponent(encoded) : '';
    setLastVisited(decoded);
  }, []);

  // Don't render on single tour and accommodation pages
  const isSingleTourPage = /^\/tours\/[^\/]+$/.test(pathname);
  const isSingleAccommodationPage = /^\/accommodations\/[^\/]+$/.test(pathname);
  // The promo landing is intentionally chrome-free: every extra link is an exit from the CTA
  const isPromoPage = pathname.startsWith('/promo');

  if (isSingleTourPage || isSingleAccommodationPage || isPromoPage) {
    return null;
  }

  // Visible if scrolled > 1% and not at the bottom
  const isVisible = pathname.startsWith('/profile/')
    ? scrollProgress < 99
    : scrollProgress > 1 && scrollProgress < 99;

  return (
    <nav
      className={`fixed right-0 bottom-0 left-0 z-10 flex h-[80px] w-full items-center justify-center rounded-[16px_16px_0px_0px] bg-white shadow-[0_-2px_11px_0_rgba(0,0,0,0.16)] transition-all duration-300 ease-in-out lg:hidden ${
        isVisible ? 'translate-y-0' : 'pointer-events-none translate-y-60'
      }`}
    >
      <div className="flex-center w-full p-[16px]">
        <div
          className={`${pathname.startsWith('/profile/') ? 'grid-cols-5' : 'grid-cols-4'} grid w-full whitespace-nowrap`}
        >
          {items.map((route, index) => {
            const isUserPanel = route.href === '/profile/user';
            const isLoggedIn = accessToken && userInfo;

            const handleClick = e => {
              if (isUserPanel && !isLoggedIn) {
                e.preventDefault();
                setShowLogin(true);
              }
            };

            return (
              <React.Fragment key={route.href}>
                <Link
                  href={route.href}
                  className="flex-center h-full flex-col gap-[4px]"
                  onClick={handleClick}
                >
                  <Icon
                    name={route.icon}
                    className={`${pathname === route.href ? 'icon-secondary' : 'icon-txt-500'} icon-24`}
                  />
                  <p
                    className={`${
                      pathname === route.href ? 'text-brand-secondary' : 'text-txt-500'
                    } text-center text-[12px]`}
                  >
                    {route.title}
                  </p>
                </Link>

                {index === 1 && pathname.startsWith('/profile/') && (
                  <Link
                    href={pathname.startsWith('/profile/user') ? '/profile/host' : '/profile/user'}
                    className="flex-center text-brand-secondary h-full flex-col gap-[4px]"
                    prefetch
                  >
                    <Icon name={SwitchIcon} className="icon-24 icon-secondary" />
                    <p className="text-center text-[12px]">سوئیچ</p>
                  </Link>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

export default BottomNavigation;
