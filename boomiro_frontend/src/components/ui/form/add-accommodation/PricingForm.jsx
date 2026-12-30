'use client';

import { CustomInput } from '@/components/ui/input';
import { Checkbox } from '../../shadcn/checkbox';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '../../shadcn/accordion';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { getFacilities } from '@/lib/server/actions/general';
import { getToken } from '@/lib/server/actions/cookies';
import toast from 'react-hot-toast';
import { DotsLoading } from '../../loading';

function PricingForm({ seasonalPrices, setSeasonalPrices, facilities, setFacilities }) {
  const [facilitiesData, setFacilitiesData] = useState([]);
  const [isLoadingFacilities, setIsLoadingFacilities] = useState(false);

  const seasons = [
    {
      key: 'spring',
      image: '/assets/img/background/spring.png',
      title: 'بهار',
    },
    {
      key: 'summer',
      image: '/assets/img/background/summer.png',
      title: 'تابستان',
    },
    {
      key: 'autumn',
      image: '/assets/img/background/autumn.png',
      title: 'پاییز',
    },
    {
      key: 'winter',
      image: '/assets/img/background/winter.png',
      title: 'زمستان',
    },
  ];

  // Fetch facilities from API
  const fetchFacilities = async () => {
    setIsLoadingFacilities(true);
    const token = await getToken();
    const { facilitiesRes, facilitiesErr } = await getFacilities(token);
    if (facilitiesRes) {
      setFacilitiesData(facilitiesRes.data);
    } else if (facilitiesErr) {
      toast.error(facilitiesErr?.message || 'خطا در بارگذاری امکانات');
    }
    setIsLoadingFacilities(false);
  };

  useEffect(() => {
    fetchFacilities();
  }, []);

  const handleSeasonalPriceChange = (season, priceType, value) => {
    setSeasonalPrices(prevPrices => ({
      ...prevPrices,
      [season]: {
        ...prevPrices[season],
        [priceType]: value,
      },
    }));
  };

  const handleFacilityToggle = facilityId => {
    setFacilities(prevFacilities => {
      if (prevFacilities.includes(facilityId)) {
        return prevFacilities.filter(id => id !== facilityId);
      } else {
        return [...prevFacilities, facilityId];
      }
    });
  };

  return (
    <>
      {/* Seasonal Prices */}
      <div className="grid grid-cols-1 gap-[13px]">
        <p className="self-stretch text-right text-[18px] font-[600] text-[#0c0c0c]">
          قیمت های فصلی
          <span className="text-red-500">*</span>
        </p>
        <Accordion type="single" collapsible className="grid w-full grid-cols-1 gap-[24px]">
          {seasons.map((season, index) => (
            <AccordionItem value={`${season.key}`} key={index} className="border-0">
              <AccordionTrigger
                className="bg-brand-primary flex h-[64px] items-center justify-between rounded-[8px] p-[4px_16px]"
                iconClassName="text-white w-[24px] h-[24px]"
              >
                <div className="flex-start gap-[12px]">
                  <div className="flex-center masked-icon h-[60px] w-[60px]">
                    <Image
                      src={season.image}
                      alt={`${season.title} background`}
                      height={60}
                      width={60}
                      className="h-full w-full"
                    />
                  </div>
                  <p className="text-[16px] font-[600] text-white">فصل {season.title}</p>
                </div>
              </AccordionTrigger>
              <AccordionContent className="mt-[32px] grid grid-cols-1 items-center justify-center gap-x-[26px] gap-y-[24px] lg:grid-cols-2">
                <div className="grid grid-cols-1 items-end justify-center gap-[10px]">
                  <p className="text-[18px] font-[600] text-[#0c0c0c]">
                    وسط هفته <span className="text-red-500">*</span>
                  </p>
                  <CustomInput
                    inputClassName="pl-10"
                    variant="with-text"
                    type="number"
                    text="تومان"
                    textClassName="text-[#0C0C0C] text-[16px]"
                    value={seasonalPrices?.[season.key]?.weekday || ''}
                    onChange={e => handleSeasonalPriceChange(season.key, 'weekday', e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-1 items-end justify-center gap-[10px]">
                  <p className="text-[18px] font-[600] text-[#0c0c0c]">
                    آخر هفته و تعطیلات عادی <span className="text-red-500">*</span>
                  </p>
                  <CustomInput
                    inputClassName="pl-10"
                    variant="with-text"
                    type="number"
                    text="تومان"
                    textClassName="text-[#0C0C0C] text-[16px]"
                    value={seasonalPrices?.[season.key]?.weekend || ''}
                    onChange={e => handleSeasonalPriceChange(season.key, 'weekend', e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-1 items-end justify-center gap-[10px]">
                  <p className="text-[18px] font-[600] text-[#0c0c0c]">
                    ایام پیک <span className="text-red-500">*</span>
                  </p>
                  <CustomInput
                    inputClassName="pl-10"
                    variant="with-text"
                    type="number"
                    text="تومان"
                    textClassName="text-[#0C0C0C] text-[16px]"
                    value={seasonalPrices?.[season.key]?.peak || ''}
                    onChange={e => handleSeasonalPriceChange(season.key, 'peak', e.target.value)}
                  />
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>

      {/* Facilities */}
      <div className="grid grid-cols-1 gap-[13px]">
        <p className="self-stretch text-right text-[18px] font-[600] text-[#0c0c0c]">
          انتخاب امکانات اقامتگاه
        </p>
        {isLoadingFacilities ? (
          <div className="flex-center p-8">
            <DotsLoading />
          </div>
        ) : (
          <>
            {facilitiesData.map((group, groupIndex) => (
              <div key={groupIndex} className="grid grid-cols-1 gap-[10px]">
                <p className="text-brand-primary text-[16px] font-[600]">{group.group_name}</p>
                <div className="border-back-900 flex-start w-full flex-wrap items-start justify-start gap-x-[16px] gap-y-[24px] rounded-[8px] border bg-white px-[10px] py-[13px] lg:px-[17px]">
                  {group.facilities.map((facility, facilityIndex) => (
                    <div key={facilityIndex} className="flex-start w-auto gap-[4px] text-nowrap">
                      <Checkbox
                        className="data-[state=checked]:bg-[#4E46B4]"
                        checked={facilities?.includes(facility.id)}
                        onCheckedChange={() => handleFacilityToggle(facility.id)}
                      />
                      <p className="text-[14px] font-[600] text-[#0c0c0c]">{facility.name}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </>
  );
}

export default PricingForm;
