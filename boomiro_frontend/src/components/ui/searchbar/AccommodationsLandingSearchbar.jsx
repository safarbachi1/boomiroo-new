'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Icon from '../icon';
import { Input } from '../shadcn/input';
import { cn } from '@/lib/utils';
import { LocationIcon, SearchIcon } from '@/icons';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../shadcn/tabs';
import { removeUrlKeys, updateUrlParamsSingleValue } from '@/lib/client/updateParams';
import { usePublicStore } from '@/app/store/publicStore';

function AccommodationsLandingSearchbar({ className, label, city, accommodation }) {
  const searchParams = useSearchParams();
  const [isFocused, setIsFocused] = useState(false);
  const [value, setValue] = useState(searchParams.get('text') || '');
  const wrapperRef = useRef(null);
  const valueRef = useRef(value);
  const setCityId = usePublicStore(state => state.setCityId);
  // همگام‌سازی مقدار value با ref
  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  // همگام‌سازی value با URL parameters
  useEffect(() => {
    setValue(searchParams.get('text') || '');
  }, [searchParams]);

  const updateParams = val => {
    if ((val ?? '').trim() !== '') {
      updateUrlParamsSingleValue('text', val, true);
    } else {
      removeUrlKeys(['text']);
      window.localStorage.removeItem('banner_city_id');
    }
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsFocused(false);
        if (valueRef.current.trim() === '') {
          removeUrlKeys(['text']);
          window.localStorage.removeItem('banner_city_id');
        }
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const hasValue = value.trim().length > 0;

  const filteredCities = useMemo(() => {
    return city?.filter(item => item.label.toLowerCase().includes(value.toLowerCase()));
  }, [city, value]);

  const filteredAccommodations = useMemo(() => {
    return accommodation?.filter(item => item.label.toLowerCase().includes(value.toLowerCase()));
  }, [accommodation, value]);

  return (
    <div className={cn('dir-rtl relative', className)} dir="rtl" ref={wrapperRef}>
      <div className="relative w-full">
        <Input
          value={value}
          onChange={e => {
            const val = e.target.value;
            setValue(val);
          }}
          onKeyDown={e => {
            if (e.key === 'Enter') {
              e.preventDefault();
              updateParams(value);

              const matchedCity = city?.find(item => item.label.trim() === value.trim());

              if (matchedCity) {
                window.localStorage.setItem('banner_city_id', matchedCity.city_id);
              } else {
                window.localStorage.removeItem('banner_city_id');
              }
            }
          }}
          onFocus={() => setIsFocused(true)}
          placeholder={isFocused || hasValue ? ' ' : label}
          className="h-[32px] w-full rounded-[32px] border border-[#D3DEE9] bg-white p-[12px_16px] text-[#717171] placeholder:text-[#717171] lg:h-[40px]"
        />

        <div className="flex-center absolute top-[2px] left-3 h-[30px] w-[30px] cursor-pointer lg:top-[5px]">
          <Icon name={SearchIcon} className="icon-txt-500" />
        </div>

        <div
          className={cn(
            'absolute z-[9999] flex w-full flex-col justify-start gap-[8px] overflow-hidden rounded-[8px] bg-white p-[12px_12px_14px_12px] shadow-[0px_1px_3px_0px_rgba(16,24,40,0.05),_0px_4px_6px_-6px_rgba(16,24,40,0.03),0px_12px_16px_-4px_rgba(16,24,40,0.08)] transition duration-200 ease-in-out',
            {
              'pointer-events-auto opacity-100': isFocused,
              'pointer-events-none opacity-0': !isFocused,
            },
          )}
        >
          <Tabs className="h-[150px] w-full overflow-auto" defaultValue="city">
            <TabsList className="w-full">
              <TabsTrigger value="accommodation" className="cursor-pointer">
                <p className="text-right text-[12px] text-[#909090]">اقامتگاه‌ها</p>
              </TabsTrigger>
              <TabsTrigger value="city" className="cursor-pointer">
                <p className="text-right text-[12px] text-[#909090]">شهرها</p>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="accommodation" className="w-full overflow-auto" dir="rtl">
              <ul className="flex flex-col items-center gap-[8px] overflow-auto">
                {filteredAccommodations?.length ? (
                  filteredAccommodations.map((item, index) => (
                    <li
                      key={index}
                      className="flex w-full cursor-pointer items-center gap-[5px] text-right text-[12px] text-[#717171]"
                      onMouseDown={() => {
                        updateParams(item.label);
                        setValue(item.label);
                        setIsFocused(false);
                      }}
                    >
                      <Icon name={LocationIcon} className="icon-txt-500 location-icon-searchbar" />
                      <p>{item.label}</p>
                    </li>
                  ))
                ) : (
                  <li className="flex w-full items-center gap-[5px] text-right text-[12px] text-[#717171]">
                    <p>موردی یافت نشد!</p>
                  </li>
                )}
              </ul>
            </TabsContent>

            <TabsContent value="city" className="w-full overflow-auto" dir="rtl">
              <ul className="scrollbar-hide flex flex-col items-center gap-[8px] overflow-auto">
                {filteredCities?.length ? (
                  filteredCities.map((item, index) => (
                    <li
                      key={index}
                      className="flex w-full cursor-pointer items-center gap-[5px] text-right text-[12px] text-[#717171]"
                      onMouseDown={() => {
                        setIsFocused(false);
                        window.localStorage.setItem('banner_city_id', item.city_id);
                        setValue(item.label);
                        updateParams(item.label);
                      }}
                    >
                      <Icon name={LocationIcon} className="icon-txt-500 location-icon-searchbar" />
                      <p>{item.label}</p>
                    </li>
                  ))
                ) : (
                  <li className="flex w-full items-center gap-[5px] text-right text-[12px] text-[#717171]">
                    <p>موردی یافت نشد!</p>
                  </li>
                )}
              </ul>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

export default AccommodationsLandingSearchbar;
