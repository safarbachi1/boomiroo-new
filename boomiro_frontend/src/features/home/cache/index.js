import { getHomePageData } from '@/lib/cache/home';
import { getBanner } from '@/lib/server/actions/general';
import { getCachedSupplementalHomeData } from './supplemental';

function hasBannerImage(banner) {
  const item = Array.isArray(banner) ? banner[0] : banner;
  return Boolean(item?.image_desktop || item?.image_mobile || item?.image);
}

export async function getOptimizedHomePageData() {
  const [baseData, supplementalData] = await Promise.all([
    getHomePageData(),
    getCachedSupplementalHomeData(),
  ]);

  let { bannerRes } = baseData;

  // اگر کش بنر خالی/ناموفق بود، یک‌بار بدون اتکا به کش دوباره بگیر
  if (!hasBannerImage(bannerRes)) {
    try {
      const { bannerRes: freshBanner } = await getBanner('home', 'homepage');
      if (hasBannerImage(freshBanner)) {
        bannerRes = freshBanner;
      }
    } catch {
      // همان مقدار کش‌شده می‌ماند
    }
  }

  return {
    ...baseData,
    ...supplementalData,
    bannerRes,
  };
}

export { getCachedSupplementalHomeData } from './supplemental';
