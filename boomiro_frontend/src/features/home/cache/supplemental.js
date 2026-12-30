import { unstable_cache } from 'next/cache';
import http from '@/app/api/axiosInstance';
import { HOME_CACHE_TAGS } from '@/lib/cache/home';

const SUPPLEMENTAL_REVALIDATE_SECONDS =
  Number(process.env.HOME_CACHE_REVALIDATE_SECONDS) || 300;

async function fetchFooterLinks() {
  try {
    const response = await http({
      url: '/footer',
      method: 'GET',
    });
    return response.data ?? null;
  } catch (err) {
    if (process.env.NODE_ENV === 'development') {
      console.error('[Home Supplemental Cache] footer fetch failed:', err.message);
    }
    return null;
  }
}

async function fetchSearchbarData() {
  try {
    const response = await http({
      url: '/accommodations/home-search',
      method: 'GET',
    });
    return response.data?.data ?? [];
  } catch (err) {
    if (process.env.NODE_ENV === 'development') {
      console.error('[Home Supplemental Cache] searchbar fetch failed:', err.message);
    }
    return [];
  }
}

async function fetchSupplementalHomeData() {
  const [footerLinks, searchbarData] = await Promise.all([
    fetchFooterLinks(),
    fetchSearchbarData(),
  ]);

  return {
    footerLinks,
    searchbarData,
  };
}

export const getCachedSupplementalHomeData = unstable_cache(
  fetchSupplementalHomeData,
  ['home-page-supplemental'],
  {
    tags: [...Object.values(HOME_CACHE_TAGS), 'home-supplemental'],
    revalidate: SUPPLEMENTAL_REVALIDATE_SECONDS,
  },
);
