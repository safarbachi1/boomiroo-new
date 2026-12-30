'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import http from '@/app/api/axiosInstance';
import { Button } from '../button';
import { DotsLoading } from '../loading';
import { CustomSelect, FloatingSelect } from '@/components/ui/select';
import { getAllProvinces } from '@/lib/server/actions/general';
import { CustomInput } from '../input';
import { cn } from '@/lib/utils';
import { Input } from '../shadcn/input';
import Icon from '../icon';
import { ArrowDownIcon, LocationIcon, SearchIcon } from '@/icons';
import { SelectItem } from '../shadcn/select';
import { useRouter } from 'next/navigation';

function SearchbarOld() {
  const router = useRouter();
  const [destinations, setDestinations] = useState([]);
  const [isFocused, setIsFocused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedDestination, setSelectedDestination] = useState('');
  const [value, setValue] = useState('');
  useEffect(() => {
    const fetchProvinces = async () => {
      setIsLoading(true);
      const { provinceRes, provinceErr } = await getAllProvinces();
      if (provinceRes) {
        setDestinations(provinceRes);
      } else if (provinceErr) {
        toast.error('در برقراری ارتباط با سرور با مشکل مواجه شدیم!');
      }
      setIsLoading(false);
    };
    fetchProvinces();
  }, []);
  const handleSubmit = () => {
    if (selectedDestination) {
      router.push(`/accommodations?province_id=${selectedDestination}`);
    } else {
      router.push('/accommodations');
    }
  };

  const mappedOptions = destinations.map(item => ({
    value: item.id,
    label: item.name,
  }));

  return (
    <>
      <div className="pointer-events-auto z-[2] mt-[22px] hidden h-[35px] w-[60%] max-w-[756px] shrink-0 items-center justify-center gap-[12px] rounded-[32px] bg-white px-[15px] py-[24px] lg:flex lg:h-[64px] lg:px-[15px]">
        <FloatingSelect
          options={isLoading ? [{ value: 'loading', label: <DotsLoading /> }] : mappedOptions}
          label="مقصد"
          placeholder="مقصد"
          className="w-full"
          triggerClassName="h-[32px] w-full sm:h-[40px] rounded-[32px] focus:ring-none"
          onValueChange={setSelectedDestination}
        />
        <Button
          onClick={handleSubmit}
          color="primary"
          className="!h-[32px] !w-[98px] rounded-[32px] lg:!h-[40px] lg:!w-[156px]"
        >
          جستجو
        </Button>
      </div>
      <form
        onSubmit={handleSubmit}
        className="pointer-events-auto mt-[14px] flex w-full max-w-[392px] flex-col items-center justify-center gap-[14px] px-[20px] lg:hidden"
      >
        <CustomSelect
          onValueChange={setSelectedDestination}
          value={selectedDestination}
          placeholder="مقصد"
          selectClassName="bg-white rounded-[72px] px-[20px] data-[placeholder]:!text-txt-500"
          items={mappedOptions.map((item, index) => (
            <SelectItem key={index} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        />
        <Button
          type="submit"
          className="flex-center bg-brand-primary !h-[48px] !w-full cursor-pointer rounded-[56px] p-[4px_16px] !text-[16px]"
        >
          <Icon name={SearchIcon} className="icon-white icon-24" />
          جستجو
        </Button>
      </form>
    </>
  );
}

export default SearchbarOld;

