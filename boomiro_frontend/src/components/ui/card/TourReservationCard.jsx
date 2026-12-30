'use client';

import { usePublicStore } from '@/app/store/publicStore';
import Icon from '@/components/ui/icon';
import {
  CalendarIconV3,
  DoorIcon,
  LocationYellowIcon,
  MoonIcon,
  StarIcon,
  SunIcon,
  UsersFillIcon,
  UsersGroupIcon,
} from '@/icons';
import Image from 'next/image';
import { notFound, redirect, useRouter } from 'next/navigation';
import moment from 'jalali-moment';

function TourReservationCard({ type }) {
  const reserveInfo = usePublicStore(state => state.reserveInfo);
  const router = useRouter();

  console.log('RESERVE INFO :', reserveInfo?.tour);
  // if (!reserveInfo?.tour) redirect('/tours');

  return (
    <section className="border-back-200 mt-[23px] flex h-auto w-full flex-col items-start justify-center gap-[10px] rounded-[32px] border bg-white p-[25px] lg:flex-row">
      <div className="h-[160px] w-full rounded-[16px] lg:w-[20%]">
        <Image
          src={reserveInfo?.tour?.main_image}
          alt="accommodation image"
          height={160}
          width={500}
          className="h-full w-full rounded-[16px] object-cover"
        />
      </div>
      <div className="flex w-full flex-col justify-center gap-[20px] md:w-[80%]">
        <div className="flex w-full flex-col items-start md:flex-row md:items-center md:justify-between">
          <h2 className="text-txt-900 text-[24px] font-[700] whitespace-nowrap lg:text-[32px]">
            {reserveInfo?.tour?.title}
          </h2>
          <span className="bg-brand-primary flex w-auto items-center justify-start gap-[4px] rounded-[4px] p-[0px_4px] md:justify-center">
            <p className="self-stretch text-right text-[18px] font-[600] text-white">
              {reserveInfo?.tour?.categories?.join(' - ')}
            </p>
          </span>
        </div>
        <div className="flex items-start justify-start gap-[4px]">
          <Icon name={LocationYellowIcon} md className="mt-[2px]" />
          <p className="text-txt-500 self-stretch text-right text-[18px]">
            مبدا : {reserveInfo?.tour?.origin_city}
          </p>
        </div>
        <div className="flex w-full flex-col items-center justify-start gap-[16px] lg:flex-row">
          <div className="flex-start w-full gap-[4px] lg:w-auto">
            <Icon name={CalendarIconV3} md className="icon-txt-500" />
            <p className="self-stretch text-right text-[16px] text-[#505050]">
              {reserveInfo?.tour?.departure_at_shamsi} - {reserveInfo?.tour?.return_at_shamsi}
            </p>
          </div>
          <div className="flex-start w-full gap-[4px] lg:w-auto">
            <Icon name={UsersFillIcon} md className="icon-txt-500" />
            <p className="self-stretch text-right text-[16px] text-[#505050]">
              {reserveInfo?.input?.adults_count} بزرگسال{' '}
              {reserveInfo?.input?.babys_count ? `${reserveInfo?.input?.babys_count} کودک` : ''}
            </p>
          </div>
          <div className="flex-start w-full gap-[4px] lg:w-auto">
            <Icon name={MoonIcon} md className="icon-txt-500" />
            <p className="self-stretch text-right text-[16px] text-[#505050]">
              {reserveInfo?.tour?.nights} شب
            </p>
          </div>
          <div className="flex-start w-full gap-[4px] lg:w-auto">
            <Icon name={SunIcon} md className="icon-txt-500" />
            <p className="self-stretch text-right text-[16px] text-[#505050]">
              {reserveInfo?.tour?.duration_days} روز
            </p>
          </div>
          <div className="flex-start w-full gap-[4px] lg:w-auto">
            <Icon name={UsersGroupIcon} md className="icon-txt-500" />
            <p className="self-stretch text-right text-[16px] text-[#505050]">
              {reserveInfo?.tour?.capacity}
              نفره
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default TourReservationCard;
