import { unstable_cache } from 'next/cache';
import http from '@/app/api/axiosInstance';

export const HOME_CACHE_TAGS = {
  all: 'home',
  banner: 'home-banner',
  cities: 'home-cities',
  notifications: 'notifications',
  homeInfo: 'home-info',
  popularAccommodations: 'popular-accommodations',
};

// بازه خودکار بررسی تغییر دیتا (ثانیه) — بعد از این مدت SSR دوباره از API می‌خواند
const HOME_CACHE_REVALIDATE_SECONDS = Number(process.env.HOME_CACHE_REVALIDATE_SECONDS) || 300;

async function fetchHomePageData() {
  const [
    bannerResult,
    citiesResult,
    announcementsResult,
    homeInfoResult,
    popularAccomsResult,
  ] = await Promise.allSettled([
    (async () => {
      try {
        const response = await http({
          url: '/banners?type=home&position=homepage',
          method: 'GET',
        });
        return { bannerRes: response.data?.data ?? null };
      } catch (err) {
        if (process.env.NODE_ENV === 'development') {
          console.error('[Home Cache] banner fetch failed:', err.message);
        }
        return { bannerRes: null };
      }
    })(),
    (async () => {
      try {
        const response = await http({
          url: '/cities',
          method: 'GET',
        });
        return { citiesRes: response.data?.data ?? [] };
      } catch (err) {
        if (process.env.NODE_ENV === 'development') {
          console.error('[Home Cache] cities fetch failed:', err.message);
        }
        return { citiesRes: [] };
      }
    })(),
    (async () => {
      try {
        const response = await http({
          url: '/notifications',
          method: 'GET',
        });
        return response.data ?? [];
      } catch (err) {
        if (process.env.NODE_ENV === 'development') {
          console.error('[Home Cache] notifications fetch failed:', err.message);
        }
        return [];
      }
    })(),
    (async () => {
      try {
        const response = await http({
          url: '/home',
          method: 'GET',
        });
        return response.data ?? {};
      } catch (err) {
        if (process.env.NODE_ENV === 'development') {
          console.error('[Home Cache] home info fetch failed:', err.message);
        }
        return {};
      }
    })(),
    (async () => {
      try {
        const response = await http({
          url: '/accommodations/popular',
          method: 'GET',
        });
        return response.data ?? [];
      } catch (err) {
        if (process.env.NODE_ENV === 'development') {
          console.error('[Home Cache] popular accommodations fetch failed:', err.message);
        }
        return [];
      }
    })(),
  ]);

  return {
    bannerRes: bannerResult.status === 'fulfilled' ? bannerResult.value.bannerRes : null,
    citiesRes: citiesResult.status === 'fulfilled' ? citiesResult.value.citiesRes : [],
    announcementsData:
      announcementsResult.status === 'fulfilled' ? announcementsResult.value : [],
    homeInfoData: homeInfoResult.status === 'fulfilled' ? homeInfoResult.value : {},
    popularAccomsData:
      popularAccomsResult.status === 'fulfilled' ? popularAccomsResult.value : [],
  };
}

const getCachedHomePageData = unstable_cache(
  fetchHomePageData,
  ['home-page-data'],
  {
    tags: Object.values(HOME_CACHE_TAGS),
    revalidate: HOME_CACHE_REVALIDATE_SECONDS,
  },
);

export async function getHomePageData() {
  return getCachedHomePageData();
}

export { HOME_CACHE_REVALIDATE_SECONDS };
