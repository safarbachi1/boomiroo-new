'use client';

import Icon from '@/components/ui/icon';
import { CustomSelect } from '@/components/ui/select';
import { SelectItem } from '@/components/ui/shadcn/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/shadcn/tabs';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { CheckIconV2, CloseCircleIcon, ElementBlocks, WaitIcon } from '@/icons';
import { getToken } from '@/lib/server/actions/cookies';
import { getHostReservations } from '@/lib/server/actions/profileHost';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import moment from 'jalali-moment';
import { CustomPagination } from '@/components/ui/pagination';
import { CustomDialog } from '@/components/ui/dialog';
import { SpinLoading } from '@/components/ui/loading';
import { ProfileHostReservationsSkeleton } from '@/components/ui/loading/skeleton';
import ProfileHostReservationsTable from './ProfileHostReservationsTable';
import { usePublicStore } from '@/app/store/publicStore';
const tabs = [
  {
    name: 'همه رزروها',
    icon: '',
    value: 'all',
  },
  {
    name: 'در انتظار تایید',
    icon: WaitIcon,
    value: 'pending',
  },
  {
    name: 'رد شده',
    icon: CloseCircleIcon,
    value: 'rejected',
  },
];

function ProfileHostReservations({ initialReservations }) {
  console.log('Reservations :', initialReservations);

  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const initialTab = searchParams.get('tab') || 'all';
  const isLargeScreen = useMediaQuery('only screen and (min-width: 768px)');
  const activeRole = usePublicStore(state => state.activeRole);

  const [activeTab, setActiveTab] = useState(initialTab);
  const [isLoading, setIsLoading] = useState(false);

  const allReservationsPage = activeTab === 'all' ? searchParams.get('page') || 1 : 1;
  const pendingReservationsPage = activeTab === 'pending' ? searchParams.get('page') || 1 : 1;
  const rejectedReservationsPage = activeTab === 'rejected' ? searchParams.get('page') || 1 : 1;

  // Make initial states
  const buildInitialState = (tabValue, page, initialData) => {
    return {
      [1]: initialTab === tabValue && page !== 1 ? initialData : undefined,
      [page]: initialData,
    };
  };

  // Data and page states
  const [allReservations, setAllReservations] = useState(
    buildInitialState('all', allReservationsPage, initialReservations?.all_reservations?.data),
  );
  const [pendingReservations, setPendingReservations] = useState(
    buildInitialState(
      'pending',
      pendingReservationsPage,
      initialReservations?.pending_reservations?.data,
    ),
  );
  const [rejectedReservations, setRejectedReservations] = useState(
    buildInitialState(
      'rejected',
      rejectedReservationsPage,
      initialReservations?.rejected_reservations?.data,
    ),
  );

  // Meta states
  const [allReservationsMeta, setAllReservationsMeta] = useState(
    buildInitialState('all', allReservationsPage, initialReservations?.all_reservations?.meta),
  );
  const [pendingReservationsMeta, setPendingReservationsMeta] = useState(
    buildInitialState(
      'pending',
      pendingReservationsPage,
      initialReservations?.pending_reservations?.meta,
    ),
  );
  const [rejectedReservationsMeta, setRejectedReservationsMeta] = useState(
    buildInitialState(
      'rejected',
      rejectedReservationsPage,
      initialReservations?.rejected_reservations?.meta,
    ),
  );

  // Refs
  const isTabChanged = useRef(false);
  const visitedAllReservationsPages = useRef(
    new Set(initialTab === 'all' ? [allReservationsPage] : []),
  );
  const visitedPendingReservationsPages = useRef(
    new Set(initialTab === 'pending' ? [pendingReservationsPage] : []),
  );
  const visitedRejectedReservationsPages = useRef(
    new Set(initialTab === 'rejected' ? [rejectedReservationsPage] : []),
  );

  const changeTab = tabValue => {
    setActiveTab(tabValue);
    isTabChanged.current = true;

    const params = new URLSearchParams(searchParams.toString());
    params.delete('page');
    router.replace(`${pathname}?tab=${tabValue}`);
  };

  const fetchReservations = async (allPage, pendingPage, rejectedPage) => {
    const token = await getToken();
    setIsLoading(true);
    const { reservationsRes, reservationsErr } = await getHostReservations(
      token,
      allPage,
      pendingPage,
      rejectedPage,
      5, // per_page_all
      5, // per_page_pending
      5, // per_page_rejected
      activeRole,
    );
    if (reservationsRes) {
      if (activeTab === 'all' && Number(allPage) <= reservationsRes?.all_reservations?.meta.total) {
        visitedAllReservationsPages.current.add(allPage);
        console.log('✅ Added to visited all pages:', allPage);
      } else if (
        activeTab === 'pending' &&
        Number(pendingPage) <= reservationsRes?.pending_reservations?.meta.total
      ) {
        visitedPendingReservationsPages.current.add(pendingPage);
        console.log('✅ Added to visited pending pages:', pendingPage);
      } else if (
        activeTab === 'rejected' &&
        Number(rejectedPage) <= reservationsRes?.rejected_reservations?.meta.total
      ) {
        visitedRejectedReservationsPages.current.add(rejectedPage);
      }

      // Update all states
      setAllReservations(prev => {
        const newState = {
          ...prev,
          [allReservationsPage]: reservationsRes?.all_reservations?.data,
        };
        return newState;
      });
      setAllReservationsMeta(prev => ({
        ...prev,
        [allReservationsPage]: reservationsRes?.all_reservations?.meta,
      }));
      setPendingReservations(prev => {
        const newState = {
          ...prev,
          [pendingReservationsPage]: reservationsRes?.pending_reservations?.data,
        };
        return newState;
      });
      setPendingReservationsMeta(prev => ({
        ...prev,
        [pendingReservationsPage]: reservationsRes?.pending_reservations?.meta,
      }));
      setRejectedReservations(prev => {
        const newState = {
          ...prev,
          [rejectedReservationsPage]: reservationsRes?.rejected_reservations?.data,
        };
        return newState;
      });
      setRejectedReservationsMeta(prev => ({
        ...prev,
        [rejectedReservationsPage]: reservationsRes?.rejected_reservations?.meta,
      }));
    } else if (reservationsErr) {
      toast.error('خطا در نمایش رزروها!');
    }
    setIsLoading(false);
  };

  // To fetch first pages when reload on (pages > 1)
  useEffect(() => {
    const fetchData = async () => {
      // Avoid fetch when tab changes
      if (isTabChanged.current) {
        isTabChanged.current = false;
        return;
      }

      // All reservations
      if (
        activeTab === 'all' &&
        (!allReservations[allReservationsPage] ||
          !visitedAllReservationsPages.current.has(allReservationsPage))
      ) {
        await fetchReservations(allReservationsPage, 1, 1);
        return;
      }

      // Pending reservations
      if (
        activeTab === 'pending' &&
        (!pendingReservations[pendingReservationsPage] ||
          !visitedPendingReservationsPages.current.has(pendingReservationsPage))
      ) {
        await fetchReservations(1, pendingReservationsPage, 1);
        return;
      }

      // Rejected reservations
      if (
        activeTab === 'rejected' &&
        (!rejectedReservations[rejectedReservationsPage] ||
          !visitedRejectedReservationsPages.current.has(rejectedReservationsPage))
      ) {
        await fetchReservations(1, 1, rejectedReservationsPage);
        return;
      }
    };

    fetchData();
  }, [activeTab, allReservationsPage, pendingReservationsPage, rejectedReservationsPage]);

  if (isLoading) {
    return <ProfileHostReservationsSkeleton />;
  }

  return (
    <section className={`w-full rounded-[12px] md:px-[15px] md:pt-[15px]`}>
      <div className="bg-back-100 mt-4 px-1 pb-[20px] md:pb-[33px] lg:px-[20px]">
        <Tabs
          dir="rtl"
          value={activeTab}
          onValueChange={changeTab}
          className={`rounded-[12px] border border-[#D3DBE0] bg-[#F5F8FC] p-[16px] md:border-none md:p-0`}
        >
          {isLargeScreen ? (
            <div className="tabs-horizontal-scroll hidden w-full overflow-x-auto md:!block">
              <TabsList className="!flex !w-max !min-w-full !items-center !justify-start gap-1 rounded-[12px] bg-transparent lg:gap-4">
                {tabs.map((tab, index) => (
                  <TabsTrigger
                    key={index}
                    value={tab.value}
                    className={`flex-center h-9 !flex-none cursor-pointer gap-1 rounded-[8px] border px-1 text-xs whitespace-nowrap md:gap-2 md:text-sm lg:px-4 lg:text-base ${activeTab === tab.value ? 'border-brand-primary text-brand-primary !bg-transparent' : 'border-[#C2C2C2] text-[#9A9A9A]'}`}
                  >
                    {tab.icon ? (
                      <Icon
                        name={tab.icon}
                        className={`${activeTab === tab.value ? 'icon-primary' : 'icon-gray-9a'} icon-24`}
                        sm
                      />
                    ) : null}
                    <span>{tab.name}</span>
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>
          ) : (
            <div className="tabs-horizontal-scroll flex w-full overflow-x-auto md:hidden">
              <div className="flex w-max min-w-full gap-2">
                {tabs.map((tab, index) => (
                  <button
                    key={index}
                    onClick={() => changeTab(tab.value)}
                    className={`flex-center h-9 flex-none cursor-pointer gap-1 rounded-[8px] border px-3 text-xs whitespace-nowrap transition-all duration-200 ${
                      activeTab === tab.value
                        ? 'border-brand-primary text-brand-primary bg-transparent'
                        : 'hover:border-brand-primary hover:text-brand-primary border-[#C2C2C2] text-[#9A9A9A]'
                    }`}
                  >
                    {tab.icon ? (
                      <Icon
                        name={tab.icon}
                        className={`${activeTab === tab.value ? 'icon-primary' : 'icon-gray-9a'} h-4 w-4`}
                      />
                    ) : null}
                    <span>{tab.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <TabsContent value="all" className="mt-2 flex flex-col gap-[16px] md:mt-0 md:gap-0">
            <div className="mt-[25px]" dir="rtl">
              <ProfileHostReservationsTable
                tableReservations={allReservations[allReservationsPage]}
              />
            </div>
          </TabsContent>

          <TabsContent value="pending" className="mt-2 flex flex-col gap-[16px] md:mt-0 md:gap-0">
            <div className="mt-[25px]" dir="rtl">
              <ProfileHostReservationsTable
                tableReservations={pendingReservations[pendingReservationsPage]}
              />
            </div>
          </TabsContent>

          <TabsContent value="rejected" className="mt-2 flex flex-col gap-[16px] md:mt-0 md:gap-0">
            <div className="mt-[25px]" dir="rtl">
              <ProfileHostReservationsTable
                tableReservations={rejectedReservations[rejectedReservationsPage]}
              />
            </div>
          </TabsContent>
        </Tabs>

        {/* Shared Pagination */}
        {!isLoading ? (
          <div dir="ltr" className="mt-4">
            <CustomPagination
              pages={
                activeTab === 'all'
                  ? allReservationsMeta[allReservationsPage]
                  : activeTab === 'pending'
                    ? pendingReservationsMeta[pendingReservationsPage]
                    : activeTab === 'rejected'
                      ? rejectedReservationsMeta[rejectedReservationsPage]
                      : null
              }
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}

export default ProfileHostReservations;
