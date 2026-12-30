'use client';

import { TourCard } from '@/components/ui/card';
import { TourCardSkeleton } from '@/components/ui/loading/skeleton';
import { CustomPagination } from '@/components/ui/pagination';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { getHostTours } from '@/lib/server/actions/profileHost';
import { getToken } from '@/lib/server/actions/cookies';
import Link from 'next/link';
import { redirect, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { SpinLoading } from '@/components/ui/loading';
import { usePublicStore } from '@/app/store/publicStore';
import { getUserProfile } from '@/lib/server/actions/profile';

function ProfileHostTours({ initialTours }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const page = searchParams.get('page') || 1;
  const isDesktopScreen = useMediaQuery('only screen and (min-width: 1024px)');
  const [isLoading, setIsLoading] = useState(false);
  const [addTourLoading, setAddTourLoading] = useState(false);
  const [tours, setTours] = useState({ [1]: initialTours?.data });
  const [toursMeta, setToursMeta] = useState({ [1]: initialTours?.meta });
  const visitedPages = useRef(new Set([1]));

  // Fetch tours
  const fetchTours = async page => {
    if (visitedPages.current.has(page)) return;

    const token = await getToken();
    setIsLoading(true);
    const { toursRes, toursErr } = await getHostTours(token, page);
    if (toursRes) {
      visitedPages.current.add(page);
      setTours(prev => ({
        ...prev,
        [page]: toursRes.data,
      }));
      setToursMeta(prev => ({
        ...prev,
        [page]: toursRes.meta,
      }));
    } else if (toursErr) {
      toast.error('خطا در دریافت تورها');
    }
    setIsLoading(false);
  };

  // Fetch when page changes
  useEffect(() => {
    fetchTours(page);
  }, [page]);

  // Fetch page 1 initially if we reload on another page
  useEffect(() => {
    if (page === 1) return;

    const fetchInitial = async () => {
      const token = await getToken();
      const { toursRes, toursErr } = await getHostTours(token, 1);
      if (toursRes) {
        setTours(prev => ({
          ...prev,
          [1]: toursRes?.data,
        }));
        setToursMeta(prev => ({
          ...prev,
          [1]: toursRes?.meta,
        }));
      } else if (toursErr) {
        console.log('Error initial tours: ', toursErr);
      }
    };

    fetchInitial();
  }, []);

  const handleNavigateToCreateTour = async () => {
    setAddTourLoading(true);
    const token = await getToken();
    if (!token) {
      redirect('/');
    }
    const { getRes, getErr } = await getUserProfile(token);
    if (getRes) {
      // Navigate to tour creation page - adjust URL as needed
      router.push('/tours/add');
    } else if (getErr) {
      redirect('/');
    }
    setAddTourLoading(false);
  };

  // Get number of all tours
  let totalToursNumber = 0;
  const totalPages = toursMeta[1]?.total;
  for (let i = 1; i <= totalPages; i++) {
    if (tours[i]) {
      totalToursNumber += tours[i].length;
    }
  }

  return (
    <section className="flex-center w-full">
      <div className="flex-center w-full flex-col gap-[25px]">
        <div className="flex-between w-full">
          <p className="text-txt-900 self-stretch text-right text-[18px] font-[600]">
            {tours[page]?.length || 0} تور
          </p>
        </div>
        <div className="w-full">
          {!isLoading ? (
            tours[page]?.length ? (
              <div className="3xl:grid-cols-3 grid w-full grid-cols-1 items-center justify-center gap-[10px] pb-[15px] sm:grid-cols-2 lg:grid-cols-3">
                {tours[page].map((tour, index) => (
                  <TourCard
                    key={index}
                    // variant="profile"  
                    tourDetail={tour}
                    className="mx-auto max-w-[394px]"
                  />
                ))}
              </div>
            ) : (
              <p className="my-6 w-full text-center text-base">هیچ توری یافت نشد!</p>
            )
          ) : (
            <div className="3xl:grid-cols-3 grid w-full grid-cols-1 items-center justify-center gap-[10px] pb-[15px] sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <TourCardSkeleton key={index} />
              ))}
            </div>
          )}

          {!isLoading && tours[page]?.length ? <CustomPagination pages={toursMeta[page]} /> : null}
        </div>
      </div>
    </section>
  );
}

export default ProfileHostTours;
