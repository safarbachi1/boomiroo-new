'use client';

import { SectionBox } from '@/components/ui/box';
import { ReservationIcon } from '@/icons';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import ManageReservation from './ManageReservation';
import { CustomPagination } from '@/components/ui/pagination';
import { getToken } from '@/lib/server/actions/cookies';
import toast from 'react-hot-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/shadcn/tabs';
import { getUserReservations } from '@/lib/server/actions/profile';
import { ProfileUserReservationsSkeleton } from '@/components/ui/loading/skeleton';

function ManageReservationLayout({ initialReservations }) {
  console.log('initialReservations', initialReservations);
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const initialTab = searchParams.get('tab') || 'tour';

  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState(initialTab);

  const isTabChanged = useRef(false);

  // Set page by active tab
  const tourPage = activeTab === 'tour' ? Number(searchParams.get('page')) || 1 : 1;
  const accomPage = activeTab === 'accommodation' ? Number(searchParams.get('page')) || 1 : 1;

  // Make initial states
  const buildInitialState = (tabValue, page, initialData) => {
    return {
      [1]: initialTab === tabValue && page !== 1 ? initialData : undefined,
      [page]: initialData,
    };
  };

  // If reload on page > 1 then set first page data
  const [tourReserves, setTourReserves] = useState(
    buildInitialState('tour', tourPage, initialReservations?.tour_reservations?.data),
  );

  // If reload on page > 1 then set first page data
  const [accomReserves, setAccomReserves] = useState(
    buildInitialState(
      'accommodation',
      accomPage,
      initialReservations?.accommodation_reservations?.data,
    ),
  );

  const [toursMeta, setToursMeta] = useState(
    buildInitialState('tour', tourPage, initialReservations?.tour_reservations?.meta),
  );

  const [accomMeta, setAccomMeta] = useState(
    buildInitialState(
      'accommodation',
      accomPage,
      initialReservations?.accommodation_reservations?.meta,
    ),
  );

  // Keep visited pages
  const visitedTourPages = useRef(new Set(initialTab === 'tour' ? [tourPage] : []));
  const visitedAccomPages = useRef(new Set(initialTab === 'accommodation' ? [accomPage] : []));

  const handleTabChange = tabValue => {
    setActiveTab(tabValue);
    isTabChanged.current = true;

    const params = new URLSearchParams(searchParams);
    params.delete('page');
    router.replace(`${pathname}?tab=${tabValue}`, { scroll: false });
  };

  // Fetch tour reservations
  const fetchReservations = async (tour_page, accom_page) => {
    // Avoid re-fetch (if data exists)
    if (tourReserves[tourPage] && accomReserves[accomPage]) {
      if (!tourPage || visitedTourPages.current.has(tourPage)) return;
      if (!accomPage || visitedAccomPages.current.has(accomPage)) return;
    }

    const token = await getToken();
    setIsLoading(true);
    const { reservationRes, reservationErr } = await getUserReservations(
      token,
      tour_page,
      accom_page,
    );
    if (reservationRes) {
      if (
        activeTab === 'tour' &&
        Number(tour_page) <= reservationRes?.tour_reservations?.meta.total
      ) {
        visitedTourPages.current.add(tour_page);
      } else if (
        activeTab === 'accommodation' &&
        Number(accom_page) <= reservationRes?.accommodation_reservations?.meta.total
      ) {
        visitedAccomPages.current.add(accom_page);
      }
      setTourReserves(prev => ({
        ...prev,
        [tour_page]: reservationRes?.tour_reservations?.data,
      }));
      setToursMeta(prev => ({
        ...prev,
        [tour_page]: reservationRes?.tour_reservations?.meta,
      }));
      setAccomReserves(prev => ({
        ...prev,
        [accom_page]: reservationRes?.accommodation_reservations?.data,
      }));
      setAccomMeta(prev => ({
        ...prev,
        [accom_page]: reservationRes?.accommodation_reservations?.meta,
      }));
    } else if (reservationErr) {
      toast.error('مشکلی در برقراری ارتباط با سرور پیش آمده است');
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

      // TOUR
      if (
        activeTab === 'tour' &&
        (!tourReserves[tourPage] || !visitedTourPages.current.has(tourPage))
      ) {
        await fetchReservations(tourPage, 1);
        return;
      }

      // ACCOMMODATION
      if (
        activeTab === 'accommodation' &&
        (!accomReserves[accomPage] || !visitedAccomPages.current.has(accomPage))
      ) {
        await fetchReservations(1, accomPage);
        return;
      }
    };

    fetchData();
  }, [tourPage, accomPage, activeTab]);

  if (isLoading) {
    return <ProfileUserReservationsSkeleton />;
  }

  return (
    <SectionBox title="مدیریت رزروها" titleIcon={ReservationIcon} variant="profile">
      <div className="mt-[16px] lg:mt-[24px]">
        {/* Tabs */}
        <Tabs dir="rtl" value={activeTab} onValueChange={handleTabChange}>
          <TabsList className="!flex h-[48px] w-full !items-center gap-2 rounded-[12px] bg-transparent sm:h-[80px] sm:gap-4 lg:!justify-start lg:border lg:border-[#D3DBE0] lg:px-[15px] xl:px-[30px]">
            <TabsTrigger
              value="tour"
              className="!bg-brand-primary flex-center w-full !flex-initial cursor-pointer rounded-[8px] border-0 p-0 px-2 text-white opacity-50 shadow-none ring-0 transition-all duration-100 hover:shadow-md data-[state=active]:opacity-100 sm:h-[48px] lg:w-auto lg:px-[16px]"
            >
              تورهای رزرو شده
            </TabsTrigger>
            <TabsTrigger
              value="accommodation"
              className="!bg-brand-primary flex-center w-full !flex-initial cursor-pointer rounded-[8px] border-0 p-0 px-2 text-white opacity-50 shadow-none ring-0 transition-all duration-100 hover:shadow-md data-[state=active]:opacity-100 sm:h-[48px] lg:w-auto lg:px-[16px]"
            >
              اقامتگاه های رزرو شده
            </TabsTrigger>
          </TabsList>

          <TabsContent value="tour" className="mt-[8px] flex flex-col gap-[24px] lg:mt-[24px]">
            {tourReserves[tourPage]?.length ? (
              <ManageReservation reserveType="tour" reserves={tourReserves[tourPage]} />
            ) : (
              <p className="my-10 w-full text-center text-sm sm:my-6 sm:text-base">
                هیچ {activeTab === 'tour' ? 'تور' : 'اقامتگاه'} رزرو شده ای یافت نشد!
              </p>
            )}
            {!isLoading ? <CustomPagination pages={toursMeta[tourPage]} /> : null}
          </TabsContent>
          <TabsContent value="accommodation" className="mt-4 flex flex-col gap-6 sm:mt-6">
            {accomReserves[accomPage]?.length ? (
              <ManageReservation reserveType="accommodation" reserves={accomReserves[accomPage]} />
            ) : (
              <p className="my-10 w-full text-center text-sm sm:my-6 sm:text-base">
                هیچ {activeTab === 'tour' ? 'تور' : 'اقامتگاه'} رزرو شده ای یافت نشد!
              </p>
            )}
            {!isLoading ? <CustomPagination pages={accomMeta[accomPage]} /> : null}
          </TabsContent>
        </Tabs>
      </div>
    </SectionBox>
  );
}

export default ManageReservationLayout;
