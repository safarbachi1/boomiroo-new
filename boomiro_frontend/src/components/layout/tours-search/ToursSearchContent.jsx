'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/shadcn/select';
import { useRouter, useSearchParams } from 'next/navigation';
import Icon from '@/components/ui/icon';
import { SortIcon } from '@/icons';
import { CustomPagination } from '@/components/ui/pagination';
import { TourCard } from '@/components/ui/card';
import toast from 'react-hot-toast';
import http from '@/app/api/axiosInstance';
import { TourCardSkeleton } from '@/components/ui/loading/skeleton';

function ToursSearchContent({ initialTours }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [tours, setTours] = useState(initialTours?.data || []);
  const [meta, setMeta] = useState(initialTours?.meta || {});
  const [numData, setNumData] = useState(initialTours?.data?.length);
  const [isContentLoading, setIsContentLoading] = useState(false);

  const dataFetchedRef = useRef(false);
  const isInitialMount = useRef(true);

  function buildFilters() {
    const filters = {};

    for (const [key, value] of searchParams.entries()) {
      if (value === '') continue;

      switch (key) {
        case 'min_price':
        case 'max_price':
        case 'user_ratings':
        case 'origin_city_id':
        case 'destination_city_id':
        case 'page':
          filters[key] = Number(value);
          break;

        case 'included_services':
          try {
            const parsedServices = JSON.parse(value);
            if (Array.isArray(parsedServices)) {
              filters[key] = parsedServices;
            }
          } catch (e) {
            console.error("Could not parse 'Services' parameter:", value);
          }
          break;

        default:
          filters[key] = value;
          break;
      }
    }
    if (!filters.page) {
      filters.page = 1;
    }

    return filters;
  }

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    const fetchItemsOnUpdate = async () => {
      const filters = buildFilters();

      setIsContentLoading(true);
      try {
        const response = await http({
          url: '/tours/search',
          method: 'POST',
          data: filters,
        });

        if (response.data) {
          setTours(response.data.data || []);
          setMeta(response.data.meta || {});
          setNumData(response.data.meta.total);
        }
      } catch (err) {
        toast.error('خطا در به‌روزرسانی نتایج.');
        console.error(err);
      }
      setIsContentLoading(false);
    };

    fetchItemsOnUpdate();

    if (dataFetchedRef.current) {
      const landingElement = document.getElementById('landing-content');
      if (landingElement) {
        landingElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, [searchParams]);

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

  const handlePageChange = newPage => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', newPage);
    router.push(`?${params.toString()}`);
  };

  const formatNumber = num => Number(num).toLocaleString('fa-IR');

  return (
    <section className="w-full pt-[33px]">
      <section className="flex w-full items-center justify-between">
        <h2 className="text-right text-[18px] font-[500] whitespace-nowrap text-[#353535] lg:text-[24px] lg:font-[600]">
          {numData !== 0 && <>{formatNumber(numData)} تور یافت شد</>}
        </h2>
        <Select onValueChange={updateSortByInUrl} value={searchParams.get('sort_by') || ''}>
          <SelectTrigger className="h-[36px] w-[150px] lg:!h-[51px] lg:w-[291px]">
            <div className="flex-center gap-[5px]">
              <SelectValue placeholder="مرتب سازی" />
              <Icon name={SortIcon} />
            </div>
          </SelectTrigger>
          <SelectContent className="!rounded-[0px]">
            <SelectItem value="cheapest" className="cursor-pointer !rounded-[0px]">
              ارزان ترین
            </SelectItem>
            <SelectItem value="most_expensive" className="cursor-pointer !rounded-[0px]">
              گران ترین
            </SelectItem>
            <SelectItem value="soonest" className="cursor-pointer !rounded-[0px]">
              تاریخ حرکت
            </SelectItem>
            <SelectItem value="most_rate" className="cursor-pointer !rounded-[0px]">
              بیشترین امتیاز کاربران
            </SelectItem>
          </SelectContent>
        </Select>
      </section>
      <section className="w-full space-y-[39px]">
        <div id="landing-content" className="flex w-full items-center justify-center">
          <div className="mt-[20px] w-full">
            {!isContentLoading ? (
              tours?.length !== 0 ? (
                <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {tours.map(tour => (
                    <TourCard tourDetail={tour} key={tour.id} />
                  ))}
                </div>
              ) : (
                <div className="flex-center mb-5 h-[200px] w-full rounded-md border border-[#E0E6F2] shadow xl:h-[260px]">
                  موردی یافت نشد!
                </div>
              )
            ) : (
              <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 9 }).map((_, index) => (
                  <TourCardSkeleton key={index} />
                ))}
              </div>
            )}
          </div>
        </div>
        {tours?.length !== 0 && <CustomPagination setPage={handlePageChange} pages={meta} />}
      </section>
    </section>
  );
}

export default ToursSearchContent;
