'use client';

import { AccommodationCard, AccommodationHostCard } from '@/components/ui/card';
import { AccommodationCardSkeleton } from '@/components/ui/loading/skeleton';
import { CustomPagination } from '@/components/ui/pagination';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { getHostAccommodations } from '@/lib/server/actions/profileHost';
import { getToken } from '@/lib/server/actions/cookies';
import Link from 'next/link';
import { redirect, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { getLastReservedData } from '@/lib/server/actions/accommodations';
import { SpinLoading } from '@/components/ui/loading';
import { usePublicStore } from '@/app/store/publicStore';
import { getUserProfile } from '@/lib/server/actions/profile';

function ProfileHostAccommodations({ initialAccomms }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const page = searchParams.get('page') || 1;
  const isDesktopScreen = useMediaQuery('only screen and (min-width: 1024px)');
  const [isLoading, setIsLoading] = useState(false);
  const [addAccomLoading, setAddAccomLoading] = useState(false);
  const [accommodations, setAccommodations] = useState({ [1]: initialAccomms?.data });
  const [accommodationsMeta, setAccommodationsMeta] = useState({ [1]: initialAccomms?.meta });
  const visitedPages = useRef(new Set([1]));

  // Fetch accomms
  const fetchAccommodations = async page => {
    if (visitedPages.current.has(page)) return;

    const token = await getToken();
    setIsLoading(true);
    const { accommRes, accommErr } = await getHostAccommodations(token, page);
    if (accommRes) {
      visitedPages.current.add(page);
      setAccommodations(prev => ({
        ...prev,
        [page]: accommRes.data,
      }));
      setAccommodationsMeta(prev => ({
        ...prev,
        [page]: accommRes.meta,
      }));
    } else if (accommErr) {
      toast.error('خطا در دریافت اقامتگاه ها');
    }
    setIsLoading(false);
  };

  // Fetch when page changes
  useEffect(() => {
    fetchAccommodations(page);
  }, [page]);

  // Fetch page 1 initially if we reload on another page
  useEffect(() => {
    if (page === 1) return;

    const fetchInitial = async () => {
      const token = await getToken();
      const { accommRes, accommErr } = await getHostAccommodations(token, 1);
      if (accommRes) {
        setAccommodations(prev => ({
          ...prev,
          [1]: accommRes?.data,
        }));
        setAccommodationsMeta(prev => ({
          ...prev,
          [1]: accommRes?.meta,
        }));
      } else if (accommErr) {
        console.log('Error initial transactions: ', accommErr);
      }
    };

    fetchInitial();
  }, []);

  const handleNavigateToCreateAccommodation = async () => {
    setAddAccomLoading(true);
    const token = await getToken();
    if (!token) {
      redirect('/');
    }
    const { getRes, getErr } = await getUserProfile(token);
    if (getRes) {
      const { lastRes, lastErr } = await getLastReservedData(token);
      if (lastRes) {
        router.push(`/accommodations/add/${lastRes?.data?.id}`);
      } else if (lastErr) {
        toast.error(
          typeof lastErr.message === 'string' ? lastErr.message : JSON.stringify(lastErr.message),
        );
      }
    } else if (getErr) {
      redirect('/');
    }
    setAddAccomLoading(false);
  };

  // Handle accommodation deletion
  const handleAccommodationDelete = deletedId => {
    // Remove the deleted accommodation from current page
    setAccommodations(prev => ({
      ...prev,
      [page]: prev[page].filter(acc => acc.id !== deletedId),
    }));
    
    // If current page becomes empty and we're not on page 1, go to previous page
    if (accommodations[page].length === 1 && page > 1) {
      router.push(`/profile/host/accommodations?page=${page - 1}`);
    }
  };

  // Get number of all accommodations
  let totalAccommsNumber = 0;
  const totalPages = accommodationsMeta[1]?.total;
  for (let i = 1; i <= totalPages; i++) {
    totalAccommsNumber += accommodations[i].length;
  }

  return (
    <section className="flex-center w-full">
      <div className="flex-center w-full flex-col gap-[25px]">
        <div className="flex-between w-full">
          <p className="text-txt-900 self-stretch text-right text-[18px] font-[600]">
            {accommodations[page]?.length} اقامتگاه
          </p>
          {/* <button className="bg-brand-primary flex-center h-[32px] rounded-[8px] p-[4px_16px]">
            <p className="text-center text-[12px] text-white"></p>
          </button> */}
          <button
            className="hover:bg-brand-primary/98 flex-center bg-brand-primary h-[32px] w-auto cursor-pointer rounded-[8px] p-[4px_16px] text-nowrap transition-all duration-100 hover:shadow-sm"
            onClick={handleNavigateToCreateAccommodation}
          >
            {addAccomLoading ? (
              <SpinLoading className="!h-[30px] !w-[30px] border-4 border-white" />
            ) : (
              <p className="text-center text-[12px] text-white">+ ثبت اقامتگاه</p>
            )}
          </button>
        </div>
        <div className="w-full">
          {!isLoading ? (
            accommodations[page].length ? (
              <div className="3xl:grid-cols-3 grid w-full grid-cols-1 items-center justify-center gap-[10px] pb-[15px] sm:grid-cols-3">
                {accommodations[page].map((accommodation, index) => (
                  <AccommodationHostCard 
                    key={index} 
                    accommodation={accommodation}
                    onDelete={handleAccommodationDelete}
                  />
                ))}
              </div>
            ) : (
              <p className="my-6 w-full text-center text-base">هیچ اقامتگاهی یافت نشد!</p>
            )
          ) : (
            Array.from({ length: 4 }).map((_, index) => <AccommodationCardSkeleton key={index} />)
          )}

          {!isLoading ? <CustomPagination pages={accommodationsMeta[page]} /> : null}
        </div>
      </div>
    </section>
  );
}

export default ProfileHostAccommodations;
