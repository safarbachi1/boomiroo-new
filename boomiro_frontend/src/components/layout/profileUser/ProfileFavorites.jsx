'use client';

import { getToken } from '@/lib/server/actions/cookies';
import { getUserFavorites } from '@/lib/server/actions/profile';
import { SectionBox } from '@/components/ui/box';
import { AccommodationCard, TourCard } from '@/components/ui/card';
import Icon from '@/components/ui/icon';
import { CustomPagination } from '@/components/ui/pagination';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/shadcn/tabs';
import { AirPlaneIcon, LikeIcon, SortIconV2 } from '@/icons';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { AccommodationCardSkeleton, TourCardSkeleton } from '@/components/ui/loading/skeleton';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { CustomSelect } from '@/components/ui/select';
import { SelectItem } from '@/components/ui/shadcn/select';

const tabs = [
  {
    id: 1,
    name: 'تور داخلی',
    value: 'tours_domestic',
  },
  {
    id: 2,
    name: 'تور خارجی',
    value: 'tours_international',
  },
  {
    id: 3,
    name: 'اقامتگاه',
    value: 'accommodations',
  },
];

function ProfileFavorites({ initialFavorites }) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const initialTab = searchParams.get('tab') || 'tours_domestic';
  const isLargeScreen = useMediaQuery('only screen and (min-width: 768px)');
  const isDesktopScreen = useMediaQuery('only screen and (min-width: 1024px)');

  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState(initialTab);

  const toursDomesticPage =
    activeTab === 'tours_domestic' ? Number(searchParams.get('page')) || 1 : 1;
  const toursInternationalPage =
    activeTab === 'tours_international' ? Number(searchParams.get('page')) || 1 : 1;
  const accommodationsPage =
    activeTab === 'accommodations' ? Number(searchParams.get('page')) || 1 : 1;

  // Make initial states
  const buildInitialState = (tabValue, page, initialData) => {
    return {
      [1]: initialTab === tabValue && page !== 1 ? initialData : undefined,
      [page]: initialData,
    };
  };

  const [toursDomestic, setToursDomestic] = useState(
    buildInitialState(
      'tours_domestic',
      toursDomesticPage,
      initialFavorites?.domestic_tour_favorites?.data,
    ),
  );
  const [toursInternational, setToursInternational] = useState(
    buildInitialState(
      'tours_international',
      toursInternationalPage,
      initialFavorites?.international_tour_favorites?.data,
    ),
  );
  const [accommodations, setAccommodations] = useState(
    buildInitialState(
      'accommodations',
      accommodationsPage,
      initialFavorites?.accommodation_favorites?.data,
    ),
  );
  const [toursDomesticMeta, setToursDomesticMeta] = useState(
    buildInitialState(
      'tours_domestic',
      toursDomesticPage,
      initialFavorites?.domestic_tour_favorites?.meta,
    ),
  );
  const [toursInternationalMeta, setToursInternationalMeta] = useState(
    buildInitialState(
      'tours_international',
      toursInternationalPage,
      initialFavorites?.international_tour_favorites?.meta,
    ),
  );
  const [accommodationsMeta, setAccommodationsMeta] = useState(
    buildInitialState(
      'accommodations',
      accommodationsPage,
      initialFavorites?.accommodation_favorites?.meta,
    ),
  );

  const isTabChanged = useRef(false);
  const visitedToursDomesticPage = useRef(
    new Set(initialTab === 'tours_domestic' ? [toursDomesticPage] : []),
  );
  const visitedToursInternationalPage = useRef(
    new Set(initialTab === 'tours_international' ? [toursInternationalPage] : []),
  );
  const visitedAccommodationsPage = useRef(
    new Set(initialTab === 'accommodations' ? [accommodationsPage] : []),
  );

  const changeTab = tabValue => {
    setActiveTab(tabValue);
    isTabChanged.current = true;

    const params = new URLSearchParams(searchParams.toString());
    params.delete('page');
    router.replace(`${pathname}?tab=${tabValue}`);
  };

  const fetchFavorites = async (accommPage, domesticPage, internationalPage) => {
    // Avoid re-fetch if exists
    if (
      toursDomestic[toursDomesticPage] &&
      toursInternational[toursInternationalPage] &&
      accommodations[accommodationsPage]
    ) {
      if (!toursDomesticPage || visitedToursDomesticPage.current.has(toursDomesticPage)) return;
      if (
        !toursInternationalPage ||
        visitedToursInternationalPage.current.has(toursInternationalPage)
      )
        return;
      if (!accommodationsPage || visitedAccommodationsPage.current.has(accommodationsPage)) return;
    }

    const token = await getToken();
    setIsLoading(true);
    const { favoriteRes, favoriteErr } = await getUserFavorites(
      token,
      accommPage,
      domesticPage,
      internationalPage,
    );
    if (favoriteRes) {
      if (
        activeTab === 'tours_domestic' &&
        Number(domesticPage) <= favoriteRes?.domestic_tour_favorites?.meta.total
      ) {
        visitedToursDomesticPage.current.add(domesticPage);
      } else if (
        activeTab === 'tours_international' &&
        Number(internationalPage) <= favoriteRes?.international_tour_favorites?.meta.total
      ) {
        visitedToursInternationalPage.current.add(internationalPage);
      } else if (
        activeTab === 'accommodations' &&
        Number(accommPage) <= favoriteRes?.accommodation_favorites?.meta.total
      ) {
        visitedAccommodationsPage.current.add(accommPage);
      }
      setToursDomestic(prev => ({
        ...prev,
        [toursDomesticPage]: favoriteRes?.domestic_tour_favorites?.data,
      }));
      setToursDomesticMeta(prev => ({
        ...prev,
        [toursDomesticPage]: favoriteRes?.domestic_tour_favorites?.meta,
      }));
      setToursInternational(prev => ({
        ...prev,
        [toursInternationalPage]: favoriteRes?.international_tour_favorites?.data,
      }));
      setToursInternationalMeta(prev => ({
        ...prev,
        [toursInternationalPage]: favoriteRes?.international_tour_favorites?.meta,
      }));
      setAccommodations(prev => ({
        ...prev,
        [accommodationsPage]: favoriteRes?.accommodation_favorites?.data,
      }));
      setAccommodationsMeta(prev => ({
        ...prev,
        [accommodationsPage]: favoriteRes?.accommodation_favorites?.meta,
      }));
    } else if (favoriteErr) {
      toast.error('خطا در نمایش علاقه مندی ها!');
    }
    setIsLoading(false);
  };

  useEffect(() => {
    const fetchData = async () => {
      // Avoid fetch when tab changes
      if (isTabChanged.current) {
        isTabChanged.current = false;
        return;
      }

      // Domestic Tour
      if (
        activeTab === 'tours_domestic' &&
        (!toursDomestic[toursDomesticPage] ||
          !visitedToursDomesticPage.current.has(toursDomesticPage))
      ) {
        await fetchFavorites(1, toursDomesticPage, 1);
        return;
      }

      // International Tour
      if (
        activeTab === 'tours_international' &&
        (!toursInternational[toursInternationalPage] ||
          !visitedToursInternationalPage.current.has(toursInternationalPage))
      ) {
        await fetchFavorites(1, 1, toursInternationalPage);
        return;
      }

      // Accommodations
      if (
        activeTab === 'accommodations' &&
        (!accommodations[accommodationsPage] ||
          !visitedAccommodationsPage.current.has(accommodationsPage))
      ) {
        await fetchFavorites(accommodationsPage, 1, 1);
        return;
      }
    };

    fetchData();
  }, [activeTab, toursDomesticPage, toursInternationalPage, accommodationsPage]);

  return (
    <SectionBox title="علاقه مندی ها" titleIcon={LikeIcon} variant="profile">
      <div className="mt-4 flex flex-col items-start justify-start gap-2 rounded-[12px] border border-[#D3DBE0] bg-white p-[16px] sm:mt-6 sm:gap-6 md:border-none md:p-0">
        {/* Tabs */}
        <div className="flex-start gap-2">
          <Icon name={SortIconV2} sm />
          <span className="font-[600]">مرتب سازی بر اساس</span>
        </div>
        <Tabs dir="rtl" value={activeTab} onValueChange={changeTab} className="w-full">
          {isLargeScreen ? (
            <TabsList className="flex-start gap-2 bg-transparent sm:gap-4">
              {tabs.map(tab => (
                <TabsTrigger
                  key={tab.id}
                  value={tab.value}
                  className={`h-9 cursor-pointer rounded-[12px] px-[6px] text-sm sm:h-12 sm:px-4 sm:text-base ${
                    activeTab === tab.value
                      ? 'text-brand-primary !bg-[#DFFBFA]'
                      : 'text-txt-500 border border-[#D3DBE0]'
                  }`}
                >
                  {tab.name}
                </TabsTrigger>
              ))}
            </TabsList>
          ) : (
            <CustomSelect
              selectClassName="flex md:!hidden !w-[50%] !h-[36px] !text-[14px] data-[placeholder]:!text-[14px]"
              variant="base"
              triggerIcon={<Icon name={AirPlaneIcon} className="icon-black h-[24px] w-[24px]" />}
              value={activeTab || 'all'}
              onValueChange={setActiveTab}
              items={tabs.map(tab => (
                <SelectItem key={tab?.value} value={tab?.value}>
                  {tab.name}
                </SelectItem>
              ))}
            />
          )}

          <TabsContent value="tours_domestic" className="mt-4">
            {!isLoading ? (
              toursDomestic[toursDomesticPage]?.length ? (
                <div className="3xl:grid-cols-4 mb-[32px] grid grid-cols-1 justify-items-center gap-3 lg:grid-cols-2 xl:grid-cols-3">
                  {toursDomestic[toursDomesticPage].map(tour => (
                    <TourCard
                      key={tour?.id}
                      variant={!isDesktopScreen ? 'profile' : null}
                      tourDetail={tour}
                      className="max-w-[480px] xl:min-w-[280px]"
                    />
                  ))}
                </div>
              ) : (
                <p className="my-10 w-full text-center text-sm sm:my-6 sm:text-base">
                  هیچ علاقه مندی یافت نشد!
                </p>
              )
            ) : (
              <div className="3xl:grid-cols-4 mb-[32px] grid grid-cols-1 justify-items-center gap-3 md:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 3 }).map((item, index) => (
                  <TourCardSkeleton key={index} />
                ))}
              </div>
            )}
            {!isLoading ? <CustomPagination pages={toursDomesticMeta[toursDomesticPage]} /> : null}
          </TabsContent>
          <TabsContent value="tours_international" className="mt-4">
            {!isLoading ? (
              toursInternational[toursInternationalPage]?.length ? (
                <div className="3xl:grid-cols-4 mb-[32px] grid grid-cols-1 justify-items-center gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {toursInternational[toursInternationalPage].map(tour => (
                    <TourCard
                      key={tour?.id}
                      tourDetail={tour}
                      className="max-w-[480px] xl:min-w-[280px]"
                    />
                  ))}
                </div>
              ) : (
                <p className="my-10 w-full text-center text-sm sm:my-6 sm:text-base">
                  هیچ علاقه مندی یافت نشد!
                </p>
              )
            ) : (
              <div className="3xl:grid-cols-4 mb-[32px] grid grid-cols-1 justify-items-center gap-3 md:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 3 }).map((item, index) => (
                  <TourCardSkeleton key={index} />
                ))}
              </div>
            )}
            {!isLoading ? (
              <CustomPagination pages={toursInternationalMeta[toursInternationalPage]} />
            ) : null}
          </TabsContent>
          <TabsContent value="accommodations" className="mt-4">
            {!isLoading ? (
              accommodations[accommodationsPage]?.length ? (
                <div className="3xl:grid-cols-4 mb-[32px] grid grid-cols-1 justify-items-center gap-3 lg:grid-cols-2 xl:grid-cols-3">
                  {accommodations[accommodationsPage].map(accom => (
                    <AccommodationCard
                      key={accom?.id}
                      variant={!isDesktopScreen ? 'profile' : null}
                      withSlider={!isDesktopScreen ? false : true}
                      accommodation={accom}
                      className="max-w-[480px] xl:min-w-[280px]"
                    />
                  ))}
                </div>
              ) : (
                <p className="my-10 w-full text-center text-sm sm:my-6 sm:text-base">
                  هیچ علاقه مندی یافت نشد!
                </p>
              )
            ) : (
              <div className="3xl:grid-cols-4 mb-[32px] grid grid-cols-1 justify-items-center gap-3 md:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 3 }).map((item, index) => (
                  <AccommodationCardSkeleton key={index} />
                ))}
              </div>
            )}
            {!isLoading ? (
              <CustomPagination pages={accommodationsMeta[accommodationsPage]} />
            ) : null}
          </TabsContent>
        </Tabs>
      </div>
    </SectionBox>
  );
}

export default ProfileFavorites;
