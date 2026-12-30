'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Searchbar } from '@/components/ui/searchbar';
import { HeaderScrollDownButton } from '../button';
import { getBanner } from '@/lib/server/actions/general';

const STATIC_FALLBACK_DESKTOP = '/assets/img/background/home-static-desktop.jpg';
const STATIC_FALLBACK_MOBILE = '/assets/img/background/home-static-mobile.webp';

function ensureHttps(url) {
  if (!url) return '';
  return url.replace(/^http:/, 'https:');
}

function pickBannerImages(banner) {
  const item = Array.isArray(banner) ? banner[0] : banner;
  if (!item) return { desktop: '', mobile: '', title: '' };
  return {
    desktop: ensureHttps(item.image_desktop || item.image || ''),
    mobile: ensureHttps(item.image_mobile || item.image || ''),
    title: item.title || '',
  };
}

/**
 * هیرو صفحه‌ی اصلی.
 * تصویر با <picture> لود می‌شود تا LCP منتظر media-queryِ JS نماند.
 * اگر بنر از SSR نیاید، یک‌بار از کلاینت بازیابی می‌شود (نه فوری استاتیک).
 */
function HomeHero({ banner, prefetchedSearchData = null }) {
  const initial = pickBannerImages(banner);
  const [bannerData, setBannerData] = useState(initial);

  useEffect(() => {
    const next = pickBannerImages(banner);
    if (next.desktop || next.mobile) {
      setBannerData(next);
    }
  }, [banner]);

  // اگر SSR/کش بنر نداشت، یک‌بار از API بگیر — استاتیک فقط آخرین راه است
  useEffect(() => {
    if (bannerData.desktop || bannerData.mobile) return;

    let cancelled = false;
    (async () => {
      try {
        const { bannerRes } = await getBanner('home', 'homepage');
        if (cancelled || !bannerRes) return;
        const next = pickBannerImages(bannerRes);
        if (next.desktop || next.mobile) {
          setBannerData(next);
        }
      } catch {
        // استاتیک می‌ماند
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [bannerData.desktop, bannerData.mobile]);

  const desktopSrc = bannerData.desktop || STATIC_FALLBACK_DESKTOP;
  const mobileSrc = bannerData.mobile || bannerData.desktop || STATIC_FALLBACK_MOBILE;
  const title = bannerData.title || 'بومیرو مثل خونه خودته';

  const handleScrollDown = () => {
    const mainContent = document.getElementById('main-content');
    if (mainContent) {
      mainContent.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative flex h-full w-full flex-col items-center">
      <div className="relative flex h-screen w-full flex-col items-center justify-start overflow-hidden bg-[#dfe7ea]">
        <picture className="absolute inset-0">
          <source media="(min-width: 1025px)" srcSet={desktopSrc} />
          {/* eslint-disable-next-line @next/next/no-img-element -- LCP: native picture+fetchPriority */}
          <img
            src={mobileSrc}
            alt=""
            aria-hidden="true"
            fetchPriority="high"
            decoding="async"
            className="h-full w-full object-cover object-center"
          />
        </picture>

        {/* فقط یک وینیت خیلی سبک — عکس روشن بماند */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/25"
        />

        <div className="relative z-[2] mt-25 flex w-full flex-col items-center justify-center lg:mt-27">
          <div className="relative z-[2] max-w-[314px] lg:w-auto lg:max-w-full">
            <p
              className="text-center text-[32px] font-[600] text-white lg:text-[48px] lg:font-[700] lg:text-nowrap"
              style={{
                textShadow:
                  '0 1px 2px rgba(0,0,0,0.55), 0 4px 18px rgba(0,0,0,0.45), 0 0 1px rgba(0,0,0,0.8)',
              }}
            >
              مکان های تازه را با{' '}
              <span className="mx-[5px] text-[32px] font-[600] text-[#FFC94D] lg:mx-[15px] lg:text-[48px] lg:font-[700]">
                بومیرو
              </span>{' '}
              کشف کنید
            </p>

            <div className="absolute top-[30px] -right-[60px] left-auto hidden w-full items-center justify-center md:flex lg:-top-[22px] lg:right-[95px]">
              <Image
                src="/assets/img/home.png"
                width={93}
                height={93}
                alt=""
                aria-hidden="true"
                loading="lazy"
                className="bounce-once-animation mt-[40px] -ml-[2px] h-[69px] w-[69px] lg:mt-[70px] lg:-ml-[8px] lg:h-[93px] lg:w-[93px]"
              />
              <Image
                src="/assets/img/heart-dotted.png"
                width={468}
                height={170}
                alt=""
                aria-hidden="true"
                loading="lazy"
                className="fade-in-line h-[100px] w-auto lg:h-[170px] lg:w-[468px]"
              />
              <Image
                src="/assets/img/car.png"
                width={141}
                height={76}
                alt=""
                aria-hidden="true"
                loading="lazy"
                className="shake-animation mt-[60px] -mr-[7px] h-[69px] w-[69px] lg:mt-[75px] lg:-mr-[20px] lg:h-[93px] lg:w-[93px]"
              />
            </div>
          </div>

          <p
            className="mt-5 w-full max-w-[500px] text-center text-[12px] font-[400] text-white sm:mt-12 sm:text-right lg:mt-20 lg:text-[24px]"
            style={{ textShadow: '0 1px 3px rgba(0,0,0,0.55), 0 3px 12px rgba(0,0,0,0.35)' }}
          >
            میخوای کجا بری؟!
          </p>
          <Searchbar prefetchedData={prefetchedSearchData} />
          <p
            className="mt-[34px] text-center text-[14px] text-white lg:text-[24px] lg:font-[600]"
            style={{ textShadow: '0 1px 3px rgba(0,0,0,0.55), 0 3px 12px rgba(0,0,0,0.35)' }}
          >
            {title}
          </p>
          <div className="flex-center absolute -bottom-[40px] z-20 w-full lg:-bottom-17">
            <HeaderScrollDownButton onClick={handleScrollDown} />
          </div>
        </div>
      </div>
    </section>
  );
}

export default HomeHero;
