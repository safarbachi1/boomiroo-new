'use client';

import Image from 'next/image';
import { ArrowLeftIcon, IconButton } from '@/icons';
import Icon from '../icon';
import { useRouter } from 'next/navigation';

function DestinationCard({ item }) {
  const router = useRouter();
  const handleClickDest = cityName => {
    router.push(`/accommodations?text=${cityName}`);
  };

  return (
    <div
      className="border-txt-200 bg-back-200 grid h-[70px] w-full max-w-[392px] grid-cols-3 items-center justify-center rounded-[8px] border p-[7px] lg:bg-white"
      onClick={() => handleClickDest(item.city_name)}
    >
      <div className="col-span-2 grid w-full grid-cols-3 items-center justify-start gap-[6px]">
        <div className="border-txt-200 h-[60px] w-full max-w-[82px] rounded-[8px] border lg:h-[55px] lg:max-w-[75px]">
          <Image
            src={item.image}
            alt={item.city_name}
            height={55}
            width={200}
            className="h-full w-full rounded-[8px] object-cover"
          />
        </div>
        <div className="grid w-full grid-cols-1 gap-[4px] whitespace-nowrap">
          <h3 className="text-txt-900 text-[16px] font-[600]">{item.city_name}</h3>
          <p className="text-txt-500 text-[14px]">{item.count} اقامتگاه</p>
        </div>
      </div>
      <div className="flex-end w-full">
        <button className="flex-end h-[24px] w-[24px] cursor-pointer rounded-full">
          <Icon name={IconButton} className="icon-40-24 rotate-180" />
        </button>
      </div>
    </div>
  );
}

export default DestinationCard;
