import Navbar from '@/components/ui/navbar';
import http from '@/app/api/axiosInstance';
import {
  AccommodationsLandingContent,
  AccommodationsLandingFilters,
} from '@/components/layout/accommodations-landing';
import { Suspense } from 'react';
import { CustomSkeleton, HomeLoading, SpinLoading } from '@/components/ui/loading';
import { buildFilters } from '@/lib/client/filters';
import { getAccommodations } from '../../../../lib/server/actions/accommodations';
import { AccommodationsLandingSkeleton } from '@/components/ui/loading/skeleton';
import { getBanner } from '@/lib/server/actions/general';
import { Skeleton } from '@/components/ui/shadcn/skeleton';
import { generateAccommodationsMetadata } from '@/lib/seo/metadata';

export async function generateMetadata({ searchParams }) {
  const params = await searchParams;
  const province = params?.province_name;
  const city = params?.city_name;

  return generateAccommodationsMetadata({ province, city, filters: params });
}

async function AccommodationsPage({ searchParams }) {
  searchParams = await searchParams;
  let accommodations = [];
  let faqs = [];
  let lastMinuteDiscounts = [];
  let filtersData = [];
  let banners = [];

  const { bannerRes, bannerErr } = await getBanner('accommodation', 'landing');
  if (bannerRes) {
    banners = bannerRes;
  }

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
  const { accomRes, accomErr } = await getAccommodations(filters);

  if (accomRes) {
    accommodations = accomRes;
  }

  try {
    const response = await http({
      url: `/faqs?page=accommodation`,
      method: 'GET',
    });
    if (response.data) {
      faqs = response.data;
    }
  } catch (err) {
    console.error('Error fetching FAQ :', err);
  }

  try {
    const response = await http({
      url: '/last-minute-discounts',
      method: 'GET',
    });
    if (response.data) {
      lastMinuteDiscounts = response.data;
    }
  } catch (err) {
    console.error('Error fetching last minutes discounts :', err);
  }

  try {
    const response = await http({
      url: '/accommodations/filters',
      method: 'GET',
    });
    if (response.data) {
      filtersData = response.data;
    }
  } catch (err) {
    console.error('Error Fetching Filters Data :', err);
  }
  // console.log('accommodations :', accommodations);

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
