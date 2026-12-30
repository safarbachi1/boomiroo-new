import Navbar from '@/components/ui/navbar';
import http from '@/app/api/axiosInstance';
import {
  AccommodationsLandingContent,
  AccommodationsLandingFilters,
} from '@/components/layout/accommodations-landing';
import { buildFilters } from '@/lib/client/filters';
import { getAccommodations } from '../../../../lib/server/actions/accommodations';
import { getBanner } from '@/lib/server/actions/general';
import { generateAccommodationsMetadata } from '@/lib/seo/metadata';

export async function generateMetadata({ searchParams }) {
  const params = await searchParams;
  const province = params?.province_name;
  const city = params?.city_name;

  return generateAccommodationsMetadata({ province, city, filters: params });
}

// Simple in-process TTL cache for slow read-only metadata endpoints (faqs, filters, last-minute)
const metaCache = globalThis.__boomiroAccomMetaCache || (globalThis.__boomiroAccomMetaCache = new Map());
async function cachedGet(key, ttlMs, fetcher) {
  const now = Date.now();
  const hit = metaCache.get(key);
  if (hit && hit.exp > now) return hit.val;
  const val = await fetcher();
  if (val !== undefined && val !== null) {
    metaCache.set(key, { val, exp: now + ttlMs });
  }
  return val;
}

async function AccommodationsPage({ searchParams }) {
  searchParams = await searchParams;

  const keyMap = {
    rooms: 'rooms',
    beds: 'beds',
    zone_type: 'area_type',
    instant_reserve: 'instant_reserve',
    class: 'space_type',
    loose: 'type',
    page: 'page',
    province: 'province_id',
  };

  const filters = buildFilters(searchParams, keyMap);

  // Fire ALL 5 API requests in parallel instead of a slow sequential waterfall!
  const [bannerResult, accomResult, faqsResult, lastMinuteResult, filtersResult] =
    await Promise.allSettled([
      cachedGet('banner:accommodation:landing', 300_000, async () => {
        const { bannerRes } = await getBanner('accommodation', 'landing');
        return bannerRes || [];
      }),
      getAccommodations(filters),
      cachedGet('faqs:accommodation', 600_000, async () => {
        const response = await http({ url: '/faqs?page=accommodation', method: 'GET' });
        return response?.data || [];
      }),
      cachedGet('last-minute-discounts', 120_000, async () => {
        const response = await http({ url: '/last-minute-discounts', method: 'GET' });
        return response?.data || [];
      }),
      cachedGet('accommodations:filters', 600_000, async () => {
        const response = await http({ url: '/accommodations/filters', method: 'GET' });
        return response?.data || [];
      }),
    ]);

  const banners = bannerResult.status === 'fulfilled' ? bannerResult.value || [] : [];
  const accommodations =
    accomResult.status === 'fulfilled' ? accomResult.value?.accomRes || [] : [];
  const faqs = faqsResult.status === 'fulfilled' ? faqsResult.value || [] : [];
  const lastMinuteDiscounts =
    lastMinuteResult.status === 'fulfilled' ? lastMinuteResult.value || [] : [];
  const filtersData = filtersResult.status === 'fulfilled' ? filtersResult.value || [] : [];

  return (
    <>
      <header className="fixed top-0 z-[40] flex w-full flex-col items-center bg-white">
        <Navbar filtersData={filtersData} />
        <AccommodationsLandingFilters filtersData={filtersData} count={filtersData.length} />
      </header>

      <div className="z-[10] w-full pb-[20px]">
        <AccommodationsLandingContent
          initialBanner={banners}
          initialAccoms={accommodations}
          lastMinuteDiscounts={lastMinuteDiscounts}
          faqs={faqs}
        />
      </div>
    </>
  );
}

export default AccommodationsPage;
