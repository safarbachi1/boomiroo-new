import http from '@/app/api/axiosInstance';
import FAQ from '@/components/ui/faq';
import { PopularTours, SpecialOffers, TourCategories } from '@/components/layout/tours-landing';
import { LandingTourHero } from '@/components/ui/hero';
import { getBanner } from '@/lib/server/actions/general';
import { Container } from '@/components/layout/container';
import { CustomBreadcrumb } from '@/components/ui/breadcrumb';
import { getToken } from '@/lib/server/actions/cookies';
import { generateToursMetadata } from '@/lib/seo/metadata';
import { generateFAQStructuredData } from '@/lib/seo/structured-data';

export const metadata = generateToursMetadata();

// In-process TTL cache for read-only tour landing metadata (prevents 15x sequential Laravel boots!)
const tourCache = globalThis.__boomiroTourMetaCache || (globalThis.__boomiroTourMetaCache = new Map());
async function cachedGet(key, ttlMs, fetcher) {
  const now = Date.now();
  const hit = tourCache.get(key);
  if (hit && hit.exp > now) return hit.val;
  const val = await fetcher();
  if (val !== undefined && val !== null) {
    tourCache.set(key, { val, exp: now + ttlMs });
  }
  return val;
}

export default async function LandingTourPage() {
  const token = await getToken();
  const headers = token ? { Authorization: `Bearer ${token}` } : undefined;

  // Batch 1: Fire ALL 10 independent API calls in parallel instead of sequentially!
  const [
    domBannerRes,
    intlBannerRes,
    domOriginsRes,
    domDestsRes,
    intlOriginsRes,
    intlDestsRes,
    popularRes,
    featuredRes,
    categoriesRes,
    faqsRes,
  ] = await Promise.allSettled([
    cachedGet('banner:tour:domestic', 300_000, async () => {
      const { bannerRes } = await getBanner('tour', 'homepage', '', '', 'domestic');
      return bannerRes || null;
    }),
    cachedGet('banner:tour:international', 300_000, async () => {
      const { bannerRes } = await getBanner('tour', 'homepage', '', '', 'international');
      return bannerRes || null;
    }),
    cachedGet('tours:origins:domestic', 600_000, async () => {
      const r = await http({ url: '/tours/origins?trip_type=domestic', method: 'GET' });
      return r?.data || [];
    }),
    cachedGet('tours:destinations:domestic', 600_000, async () => {
      const r = await http({ url: '/tours/destinations?trip_type=domestic', method: 'GET' });
      return r?.data || [];
    }),
    cachedGet('tours:origins:international', 600_000, async () => {
      const r = await http({ url: '/tours/origins?trip_type=international', method: 'GET' });
      return r?.data || [];
    }),
    cachedGet('tours:destinations:international', 600_000, async () => {
      const r = await http({ url: '/tours/destinations?trip_type=international', method: 'GET' });
      return r?.data || [];
    }),
    cachedGet('tours:popular', 300_000, async () => {
      const r = await http({ url: '/tours/popular', method: 'GET' });
      return r?.data || [];
    }),
    http({ url: '/tours/featured', method: 'GET', headers }),
    cachedGet('tours:categories', 600_000, async () => {
      const r = await http({ url: '/tours/categories', method: 'GET' });
      return r?.data || [];
    }),
    cachedGet('faqs:tour', 600_000, async () => {
      const r = await http({ url: '/faqs?page=tour', method: 'GET' });
      return r?.data || [];
    }),
  ]);

  const domesticBannerRes = domBannerRes.status === 'fulfilled' ? domBannerRes.value : null;
  const internationalBannerRes = intlBannerRes.status === 'fulfilled' ? intlBannerRes.value : null;

  const tripType = [
    {
      type: 'domestic',
      originData: domOriginsRes.status === 'fulfilled' ? domOriginsRes.value || [] : [],
      destinationData: domDestsRes.status === 'fulfilled' ? domDestsRes.value || [] : [],
    },
    {
      type: 'international',
      originData: intlOriginsRes.status === 'fulfilled' ? intlOriginsRes.value || [] : [],
      destinationData: intlDestsRes.status === 'fulfilled' ? intlDestsRes.value || [] : [],
    },
  ];

  const popularDestinations = popularRes.status === 'fulfilled' ? popularRes.value || [] : [];
  const specialOffers =
    featuredRes.status === 'fulfilled' ? featuredRes.value?.data || [] : [];
  const tourCategories =
    categoriesRes.status === 'fulfilled' && Array.isArray(categoriesRes.value)
      ? categoriesRes.value.map((c) => ({ ...c }))
      : [];
  const faqs = faqsRes.status === 'fulfilled' ? faqsRes.value || [] : [];

  // Batch 2: Fetch ALL category subsets in parallel (instead of slow sequential for-loop!)
  if (tourCategories.length > 0) {
    await Promise.allSettled(
      tourCategories.map(async (category) => {
        const tours = await cachedGet(`tours:cat:${category.id}`, 180_000, async () => {
          const subsetResponse = await http({
            url: `/tours/by-category/${category.id}`,
            method: 'GET',
          });
          return subsetResponse?.data || [];
        });
        category.tours = tours;
      }),
    );
  }

  const faqStructuredData = faqs.length > 0 ? generateFAQStructuredData(faqs) : null;

  return (
    <>
      {faqStructuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(faqStructuredData),
          }}
        />
      )}

      <Container className="border-b-input mb-[10px] border-b p-[20px]">
        <CustomBreadcrumb className="mb-0 border-0 py-0" />
      </Container>
      <LandingTourHero
        tripTypes={tripType}
        domesticBanner={domesticBannerRes}
        internationalBanner={internationalBannerRes}
      />
      <Container>
        <section className="mx-auto h-full w-full flex-col">
          <PopularTours popularTours={popularDestinations} />
          <SpecialOffers specialTours={specialOffers?.data} />
          <TourCategories tourCategories={tourCategories} />
          <FAQ faqs={faqs} variant="basic" />
        </section>
      </Container>
    </>
  );
}
