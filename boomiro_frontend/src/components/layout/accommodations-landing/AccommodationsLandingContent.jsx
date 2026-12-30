'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import http from '@/app/api/axiosInstance';
import toast from 'react-hot-toast';
import dynamic from 'next/dynamic';

import { AccommodationCard } from '@/components/ui/card';
import { CustomPagination } from '@/components/ui/pagination';

// Dynamic import برای CustomMap
const CustomMap = dynamic(() => import('@/components/ui/map').then(mod => mod.CustomMap), {
  ssr: false,
});

import { usePublicStore } from '@/app/store/publicStore';
import { Switch } from '@/components/ui/shadcn/switch';
import { SortIcon } from '@/icons';
import Icon from '@/components/ui/icon';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/shadcn/select';
import { CustomAccordion } from '@/components/ui/accordion';
import LastMinuteDiscounts from './LastMinuteDiscounts';
import Details from './Details';
import AccommodationsLandingBanner from './AccommodationsLandingBanner';
import { cn } from '@/lib/utils';
import FAQ from '@/components/ui/faq';

import { useMediaQuery } from '@/hooks/useMediaQuery';
import { getAccommodations } from '@/lib/server/actions/accommodations';
import {
  AccommodationCardSkeleton,
  MapSkeleton,
} from '@/components/ui/loading/skeleton';
import { buildFilters } from '@/lib/client/filters';
import { getBanner } from '@/lib/server/actions/general';
import { CustomBreadcrumb } from '@/components/ui/breadcrumb';

function AccommodationsLandingContent({ initialAccoms, initialBanner, lastMinuteDiscounts, faqs }) {
  // console.log('Initial accomms :', initialAccoms);a
  const searchParams = useSearchParams();
  const router = useRouter();
  const [numData, setNumData] = useState(initialAccoms?.meta?.total);
  const setMapAccommodations = usePublicStore(state => state.setMapAccommodations);
  const [showMap, setShowMap] = useState(true);
  const [accommodations, setAccommodations] = useState(initialAccoms);
  const [isLoading, setIsLoading] = useState(false);
  const [mapIsLoading, setMapIsLoading] = useState(false);
  const [banner, setBanner] = useState(initialBanner);
  const [isPending, startTransition] = useTransition();
  const [viewportWidth, setViewportWidth] = useState(0);
  const cityId = JSON.parse(window.localStorage.getItem('banner_city_id'));
  const provinceId = JSON.parse(window.localStorage.getItem('banner_province_id'));
  const isMobile = useMediaQuery('only screen and (max-width: 764px)');
  const isTablet = useMediaQuery('only screen and (min-width: 765px) and (max-width: 1023px)');
  const dataFetchedRef = useRef(false);
  const MAX_CARD_WIDTH = 380;
  const MIN_CARD_WIDTH = 280;
  const CARD_GAP = 16;

  // تعیین تعداد کارت در هر ردیف بر اساس breakpoint و نمایش نقشه
  const getCardsPerRow = () => {
    if (isMobile) return 1;
    if (isTablet) return 2;
    if (showMap) return 3;

    if (!viewportWidth) return 4;
    const horizontalPadding = 80; // padding applied to landing content
    const availableWidth = Math.max(viewportWidth - horizontalPadding, MIN_CARD_WIDTH);
    const possibleColumns = Math.floor(availableWidth / (MIN_CARD_WIDTH + CARD_GAP));

    return Math.max(3, possibleColumns || 1);
  };
  useEffect(() => {
    const updateWidth = () => {
      setViewportWidth(window.innerWidth);
    };

    updateWidth();
    window.addEventListener('resize', updateWidth);

    return () => {
      window.removeEventListener('resize', updateWidth);
    };
  }, []);

  const cardsPerRow = getCardsPerRow();

  const fetchItems = async () => {
    const paramsObj = {};
    for (const [k, v] of searchParams.entries()) {
      paramsObj[k] = v;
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

    const filters = buildFilters(paramsObj, keyMap);

    setMapIsLoading(dataFetchedRef.current ? false : true);
    setIsLoading(true);
    const { accomRes, accomErr } = await getAccommodations(filters);

    if (accomRes) {
      setAccommodations(accomRes);
      setMapAccommodations(accomRes.data);
      setNumData(accomRes.meta.total);
      dataFetchedRef.current = true;
    } else if (accomErr) {
      toast.error('در برقراری ارتباط با سرور با مشکل مواجه شدیم!.');
    }
    setMapIsLoading(false);
    setIsLoading(false);
  };

  const toggleInstantReserve = checked => {
    const currentParams = new URLSearchParams(window.location.search);
    const classValues = [];
    const looseValues = [];
    const keyValueParams = [];

    for (const [key, val] of currentParams.entries()) {
      if (key === 'page') continue;
      if (/^class\[\d+\]$/.test(key)) {
        classValues.push(val);
      } else if (val === '') {
        looseValues.push(key);
      } else if (key !== 'instant_reserve') {
        keyValueParams.push(`${key}=${val}`);
      }
    }

    if (checked) {
      keyValueParams.push('instant_reserve=1');
    }

    const newParams = [
      ...keyValueParams,
      ...classValues.map((val, idx) => `class[${idx}]=${val}`),
      ...looseValues,
    ];

    const newUrl = `${window.location.pathname}?${newParams.join('&')}`;
    window.history.pushState({}, '', newUrl);
  };

  const updateSortByInUrl = value => {
    const currentParams = new URLSearchParams(window.location.search);
    const classValues = [];
    const looseValues = [];
    const keyValueParams = [];

    for (const [key, val] of currentParams.entries()) {
      if (key === 'page') continue;
      if (/^class\[\d+\]$/.test(key)) {
        classValues.push(val);
      } else if (val === '') {
        looseValues.push(key);
      } else if (key !== 'sort_by') {
        keyValueParams.push(`${key}=${val}`);
      }
    }

    keyValueParams.push(`sort_by=${value}`);

    const newParams = [
      ...keyValueParams,
      ...classValues.map((val, idx) => `class[${idx}]=${val}`),
      ...looseValues,
    ];

    const newUrl = `${window.location.pathname}?${newParams.join('&')}`;
    window.history.pushState({}, '', newUrl);
  };

  useEffect(() => {
    if (!dataFetchedRef.current) return;

    const params = new URLSearchParams(searchParams.toString());
    const page = Number(params.get('page'));
    console.log('FETCH ITEMS USEEFFECT ');

    // Fetch new items
    fetchItems();

    // Scroll to accommodations content when page > 1 or filters are changed
    // if (dataFetchedRef.current) {
    //   const landingElement = document.getElementById('landing-content');
    //   if (landingElement) {
    //     landingElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    //   }
    // }
  }, [searchParams.toString()]);

  useEffect(() => {
    if (!dataFetchedRef.current) return;
    console.log('BANNER FETCH USEEFFECT AND CITY ID CHANGES ');
    startTransition(async () => {
      const type = cityId ? 'city' : 'province';
      const id = cityId ? cityId : provinceId;

      const { bannerRes } = await getBanner('accommodation', 'landing', id, type);
      if (bannerRes) {
        // console.log('SET BANNER CSR ');
        setBanner(bannerRes);
      }
    });
  }, [cityId, provinceId]);

  useEffect(() => {
    dataFetchedRef.current = true;
  }, []);

  return (
    <div className="mt-[100px] flex flex-col justify-center">
      <section className="flex w-full flex-col-reverse items-start justify-between gap-[0px] lg:flex-row">
        <div
          id="landing-content"
          className={cn(
            'mt-[20px] flex w-full flex-col items-center gap-[10px] px-[20px] pb-[20px] sm:mt-[60px]',
            showMap ? 'lg:w-[calc(100%-50%)] lg:pr-[20px]' : 'w-full',
          )}
        >
          <AccommodationsLandingBanner banner={banner} isMobile={isMobile} isLoading={isPending} />

          <CustomBreadcrumb />
          <section className="flex w-full flex-col items-start justify-between pl-[40px] sm:flex-row sm:items-center">
            <h2 className="text-right text-[18px] font-[500] text-[#353535] lg:text-[24px] lg:font-[600]">
              {numData} اقامتگاه یافت شد
            </h2>
            <div className="flex-center gap-[12px] text-nowrap">
              <div className="flex-center gap-[6px]">
                <label className="text-[12px] text-[#353535] lg:text-[16px]">رزرو فوری</label>
                <Switch
                  checked={searchParams.get('instant_reserve') == 1}
                  onCheckedChange={toggleInstantReserve}
                />
              </div>
              <div className="flex items-center justify-center gap-[6px]">
                <label className="text-[12px] text-nowrap text-[#353535] lg:text-[16px]">
                  نمایش نقشه
                </label>
                <Switch checked={showMap} onCheckedChange={setShowMap} />
              </div>
              <Select onValueChange={updateSortByInUrl} value={searchParams.get('sort_by') || ''}>
                <SelectTrigger className="lg:w-[150px]">
                  <div className="flex-center gap-[5px]">
                    <SelectValue placeholder="مرتب سازی" />
                    <Icon name={SortIcon} />
                  </div>
                </SelectTrigger>
                <SelectContent className="!rounded-[0px]">
                  <SelectItem value="cheapest" className="!rounded-[0px]">
                    ارزان ترین
                  </SelectItem>
                  <SelectItem value="most_expensive" className="!rounded-[0px]">
                    گران ترین
                  </SelectItem>
                  <SelectItem value="most_rate" className="!rounded-[0px]">
                    بیشترین امتیاز
                  </SelectItem>
                  <SelectItem value="most_popular" className="!rounded-[0px]">
                    محبوب ترین
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </section>
          {/* <div
            className={cn(
              "3xl:grid-cols-[repeat(auto-fit,_minmax(250px,_1fr))] mt-[20px] grid w-full  grid-cols-[repeat(auto-fit,_minmax(250px,_1fr))] justify-items-center gap-[10px] px-[20px] xl:grid-cols-[repeat(auto-fit,_minmax(260px,_1fr))]",
            )}
          > */}
          <div
            className={cn(
              'mt-[20px] grid w-full',
              showMap
                ? 'grid-cols-1 gap-[18px] justify-items-stretch sm:grid-cols-2 sm:gap-[16px] lg:grid-cols-3'
                : 'grid-cols-1 gap-[18px] sm:grid-cols-2 sm:gap-[12px] lg:grid-cols-3 xl:grid-cols-4',
            )}
          >
            {!isLoading ? (
              accommodations?.data?.length ? (
                accommodations.data.map((item, index) => (
                  <AccommodationCard
                    withSlider={true}
                    key={index}
                    className={cn('w-full justify-self-stretch sm:justify-self-center', showMap && 'sm:max-w-[293px]')}
                    accommodation={item}
                  />
                ))
              ) : (
                <div className="flex-center col-span-full">موردی یافت نشد!</div>
              )
            ) : (
              Array.from({ length: 12 }).map((_, index) => (
                <AccommodationCardSkeleton
                  key={index}
                  className={cn('w-full justify-self-stretch sm:justify-self-center', showMap && 'sm:max-w-[293px]')}
                />
              ))
            )}
          </div>
          <CustomPagination pages={accommodations?.meta} />
          <div className="flex-center w-full flex-col gap-[25px]">
            <Details />
            <LastMinuteDiscounts discounts={lastMinuteDiscounts} />
            <FAQ faqs={faqs} variant="basic" />
          </div>
        </div>
        <div
          className={cn(
            'top-0 h-[400px] w-full lg:fixed lg:left-0 lg:mt-[120px] lg:h-[calc(100%_-_122px)] lg:w-[50%]',
            showMap ? 'block' : 'hidden',
          )}
        >
          {!mapIsLoading ? (
            <CustomMap initialAccommodations={accommodations.data} shouldResize={showMap} />
          ) : (
            <MapSkeleton />
          )}
        </div>
      </section>
    </div>
  );
}

export default AccommodationsLandingContent;
