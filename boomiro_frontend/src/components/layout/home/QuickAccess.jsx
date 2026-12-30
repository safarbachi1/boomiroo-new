'use client';

import { DestinationCard } from '@/components/ui/card';
import { RoyalLineDivider } from '@/components/ui/divider';
import Icon from '@/components/ui/icon';
import dynamic from 'next/dynamic';

// Map را به صورت lazy load کن (بدون لودینگ اضافی)
const Map = dynamic(() => import('@/components/ui/map').then(mod => mod.Map), {
  ssr: false,
});

import {
  CustomSelect,
  FloatingSelect,
  SearchableFloatingSelect,
  SearchableCustomSelect,
} from '@/components/ui/select';
import { SelectItem } from '@/components/ui/shadcn/select';
import {
  ArrowLeftIcon,
  BuildingIcon,
  BuildingsBunchIcon,
  LineIcon,
  LineIconFullWidth,
  LocationTickIcon,
  RoyalLines,
  SearchIcon,
  SearchIconWithLike,
  UsersIcon,
} from '@/icons';
import { getAllCities } from '@/lib/server/actions/general';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

function QuickAccess({ accommodations, cities }) {
  const router = useRouter();
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedRoom, setSelectedRoom] = useState('');
  const [selectedCounts, setSelectedCounts] = useState('');

  const mappedOptions = cities.map(item => ({
    value: item.name,
    label: item.name,
  }));
  const roomOptions = Array.from({ length: 50 }, (_, i) => ({
    value: (i + 1).toString(),
    label: (i + 1).toString(),
  }));

  const peopleOptions = Array.from({ length: 50 }, (_, i) => ({
    value: (i + 1).toString(),
    label: (i + 1).toString(),
  }));

  const handleSubmit = () => {
    const params = new URLSearchParams();

    if (selectedCity) {
      params.append('text', selectedCity);
    }
    if (selectedRoom) {
      params.append('rooms', selectedRoom);
    }
    if (selectedCounts) {
      params.append('min_capacity', selectedCounts);
    }

    const navigateTo = `/accommodations${params.toString() ? '?' + params.toString() : ''}`;

    router.push(navigateTo);
  };

  return (
    <section
      id="quick-access"
      className={`flex-center mt-[20px] flex-wrap gap-[15px] xl:flex-row-reverse xl:flex-nowrap ${accommodations?.length ? 'mb-[32px] lg:mb-[75px]' : ''} w-full`}
    >
      <div className="flex w-full flex-col items-center justify-start gap-[14px] px-[2rem] lg:gap-[6px] lg:px-0 xl:hidden">
        <div className="flex-start gap-[4px] self-start">
          <p className="text-txt-900 text-right text-[18px] font-[600] text-nowrap md:text-[32px] md:font-[700]">
            کشف <span className="text-brand-primary">مقاصد دلخواه</span> با دسترسی سریع
          </p>
          <Icon name={LineIcon} className="hidden lg:flex" />
        </div>
        <p className="text-txt-500 self-start text-right text-[14px] md:text-[18px]">
          شهر مورد نظر خود را انتخاب کنید یا نام شهر و جاذبه‌ای که به دنبال آن هستید را جستجو کنید.
          با این ابزار، در کمترین زمان به اطلاعات کامل درباره اقامتگاه ها دست پیدا خواهید کرد .شروع
          کنید و سفر رؤیایی خود را برنامه‌ریزی کنید!
        </p>
      </div>
      {/* First Section  */}
      <section className="flex-center w-full xl:w-[40%]">
        <Map />
      </section>
      {/* Second Section  */}
      <section className="flex w-full flex-col items-center lg:w-[60%]">
        {/* Headline text  */}
        <div className="hidden w-full flex-col items-center justify-start gap-[6px] xl:flex">
          <div className="flex-start gap-[4px] self-start">
            <p className="text-txt-900 text-right text-[18px] font-[600] text-nowrap md:text-[32px] md:font-[700]">
              کشف <span className="text-brand-primary">مقاصد دلخواه</span> با دسترسی سریع
            </p>
            <Icon name={LineIcon} />
          </div>
          <p className="text-txt-500 self-start text-right text-[14px] md:text-[18px]">
            شهر مورد نظر خود را انتخاب کنید یا نام شهر و جاذبه‌ای که به دنبال آن هستید را جستجو
            کنید. با این ابزار، در کمترین زمان به اطلاعات کامل درباره اقامتگاه ها دست پیدا خواهید
            کرد .شروع کنید و سفر رؤیایی خود را برنامه‌ریزی کنید!
          </p>
        </div>

        {/* Search Box  */}
        {/* DESKTOP  */}
        <div className="border-txt-200 hidden h-[74px] w-full grid-cols-1 items-center justify-center gap-[8px] rounded-[8px] border bg-white p-[8px] lg:grid">
          <div className="flex-center gap-[8px]">
            <div className="col-span-3 grid w-full grid-cols-3 gap-[8px]">
              <SearchableFloatingSelect
                options={mappedOptions}
                label="شهر"
                className="!h-[32px] w-full"
                placeholder="شهر"
                labelIcon={LocationTickIcon}
                value={selectedCity}
                onValueChange={setSelectedCity}
                id="city-select-desktop"
              />
              <FloatingSelect
                options={[
                  { label: 'یک اتاق', value: '1' },
                  { label: 'دو اتاق', value: '2' },
                  { label: 'سه اتاق', value: '3' },
                  { label: 'چهار اتاق', value: '4' },
                  { label: 'بیش از چهار اتاق', value: '5' },
                ]}
                label="تعداد اتاق"
                className="h-[32px] w-full"
                placeholder="تعداد اتاق"
                labelIcon={BuildingIcon}
                value={selectedRoom}
                onValueChange={setSelectedRoom}
                id="rooms-select-desktop"
              />
              <FloatingSelect
                options={[
                  { label: 'یک نفر', value: '1' },
                  { label: 'دو نفر', value: '2' },
                  { label: 'سه نفر', value: '3' },
                  { label: 'چهار نفر ', value: '4' },
                  { label: 'بیش از چهار نفر', value: 'all' },
                ]}
                label="تعداد نفرات"
                className="h-[32px] w-full"
                placeholder="تعداد نفرات"
                labelIcon={UsersIcon}
                value={selectedCounts}
                onValueChange={setSelectedCounts}
                id="people-select-desktop"
              />
            </div>
            <button
              className="flex-center bg-brand-primary h-[40px] w-full max-w-[50px] cursor-pointer rounded-[8px]"
              onClick={handleSubmit}
            >
              <Icon name={SearchIcon} />
            </button>
          </div>
        </div>

        {/* MOBILE  */}
        <div className="bg-back-50 grid h-full w-full grid-cols-1 gap-[28px] rounded-[0px_0px_12px_12px] px-[24px] py-[16px] lg:hidden">
          <div className="flex-start gap-[5px]">
            <Icon name={SearchIconWithLike} className="icon-24" />
            <p className="text-brand-primary text-center text-[16px] font-[600]">جستجو پیشرفته</p>
          </div>
          <div className="grid w-full grid-cols-1 items-end justify-end gap-[16.5px]">
            <div className="grid w-full grid-cols-1 gap-[20px] sm:grid-cols-2">
              <div className="grid w-full grid-cols-1 gap-[8px]">
                <div className="flex-start gap-[5px]">
                  <Icon name={BuildingsBunchIcon} className="icon-txt-500 icon-20" />
                  <p className="text-txt-500 text-right text-[14px]">تعداد اتاق</p>
                </div>
                <CustomSelect
                  placeholder="تعداد اتاق"
                  selectClassName="!text-[14px] data-[placeholder]:!text-[14px] !h-[40px]"
                  id="rooms-select-mobile"
                  items={[
                    { label: 'یک اتاق', value: '1' },
                    { label: 'دو اتاق', value: '2' },
                    { label: 'سه اتاق', value: '3' },
                    { label: 'چهار اتاق', value: '4' },
                    { label: 'بیش از چهار اتاق', value: '5' },
                  ].map((item, index) => (
                    <SelectItem key={index} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                  value={selectedRoom}
                  onValueChange={setSelectedRoom}
                />
              </div>
              <div className="grid w-full grid-cols-1 gap-[8px]">
                <div className="flex-start gap-[5px]">
                  <Icon name={BuildingIcon} className="icon-txt-500 icon-20" />
                  <p className="text-txt-500 text-right text-[14px]">ظرفیت هر اتاق</p>
                </div>
                <CustomSelect
                  placeholder="تعداد نفرات"
                  selectClassName="!text-[14px] data-[placeholder]:!text-[14px] !h-[40px]"
                  id="people-select-mobile"
                  items={[
                    { label: 'یک نفر', value: '1' },
                    { label: 'دو نفر', value: '2' },
                    { label: 'سه نفر', value: '3' },
                    { label: 'چهار نفر ', value: '4' },
                    { label: 'بیش از چهار نفر', value: 'all' },
                  ].map((item, index) => (
                    <SelectItem key={index} value={item.value} className="">
                      {item.label}
                    </SelectItem>
                  ))}
                  value={selectedCounts}
                  onValueChange={setSelectedCounts}
                />
              </div>
            </div>
            <div className="grid w-full grid-cols-1 items-end gap-[20px] sm:grid-cols-2">
              <div className="grid w-full grid-cols-1 gap-[8px]">
                <div className="flex-start gap-[5px]">
                  <Icon name={LocationTickIcon} className="icon-txt-500 icon-20" />
                  <p className="text-txt-500 text-right text-[14px]">شهر</p>
                </div>
                <SearchableCustomSelect
                  placeholder="شهر"
                  selectClassName="!text-[14px] data-[placeholder]:!text-[14px] !h-[40px]"
                  id="city-select-mobile"
                  options={mappedOptions}
                  value={selectedCity}
                  onValueChange={setSelectedCity}
                />
              </div>
              <button
                className="bg-brand-primary flex-center h-[40px] max-w-[125px] gap-[4px] rounded-[4px] p-[4px_16px] text-[16px] text-white"
                onClick={handleSubmit}
              >
                <Icon name={SearchIcon} className="icon-white icon-20" />
                جستجو
              </button>
            </div>
          </div>
        </div>
        <RoyalLineDivider className="lg:hidden" />
        {/* Headline Text  */}
        {accommodations?.length ? (
          <>
            <div className="grid w-full grid-cols-3 gap-[4px] px-[5px] text-nowrap lg:mt-[15px] lg:px-0">
              <div className="flex-start col-span-2 w-[135%] gap-[8px]">
                <p className="text-txt-900 self-stretch text-right text-[16px] font-[600] lg:text-[18px]">
                  مقاصد <span className="text-brand-primary">پرطرفدار</span>
                </p>
                <div className="grid w-full grid-cols-1 items-center justify-center">
                  <Icon
                    name={LineIconFullWidth}
                    // className="w-full max-w-[250px] md:max-w-[450px]"
                    className="w-full"
                  />
                </div>
              </div>
              <button
                className="flex-end w-full cursor-pointer gap-[4px]"
                onClick={() => router.push('/accommodations')}
              >
                <p className="text-txt-500 text-right text-[18px]">مشاهده همه</p>
                <Icon name={ArrowLeftIcon} />
              </button>
            </div>
            {/* Container Card  */}
            <div className="flex-center mt-[30px] w-full px-[10px] lg:px-0">
              <div className="grid w-full grid-cols-1 items-center justify-center">
                <div className="grid w-full grid-cols-1 place-items-center items-center justify-center gap-[23px] md:grid-cols-2">
                  {accommodations.map((item, index) => (
                    <DestinationCard key={index} item={item} />
                  ))}
                </div>
              </div>
            </div>
          </>
        ) : null}
      </section>
    </section>
  );
}

export default QuickAccess;
