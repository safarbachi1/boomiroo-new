'use client';

import { usePublicStore } from '@/app/store/publicStore';
import Icon from '@/components/ui/icon';
import {
  CalendarIconV3,
  DoorIcon,
  LocationYellowIcon,
  MoonIcon,
  StarIcon,
  UsersFillIcon,
} from '@/icons';
import Image from 'next/image';
import { notFound, redirect, useRouter } from 'next/navigation';
import moment from 'jalali-moment';

function AccommodationReservationCard({ type }) {
  const reserveInfo = usePublicStore(state => state.reserveInfo);
  const router = useRouter();
  if (!reserveInfo?.accommodation) redirect('/accommodations');

  return (
    <section className="border-back-200 mt-[23px] flex h-auto w-full flex-col items-start justify-center gap-[10px] rounded-[32px] border bg-white p-[25px] lg:flex-row">
      <div className="h-[160px] w-full rounded-[16px] lg:w-[20%]">
        <Image
          src={reserveInfo.accommodation.main_image}
          alt="accommodation image"
          height={160}
          width={500}
          className="h-full w-full rounded-[16px] object-cover"
        />
      </div>
      <div className="flex w-full flex-col justify-center gap-[20px] md:w-[80%]">
        <div className="flex w-full flex-col items-start md:flex-row md:items-center md:justify-between">
          <h2 className="text-txt-900 text-[24px] font-[700] whitespace-nowrap lg:text-[32px]">
            {reserveInfo.accommodation.name}
          </h2>
          <span className="bg-brand-primary flex w-auto items-center justify-start gap-[4px] rounded-[4px] p-[0px_4px] md:justify-center">
            <Icon name={StarIcon} className="flex-center" md />
            <p className="self-stretch text-right text-[18px] font-[600] text-white">
              {Number(reserveInfo.accommodation.rate).toLocaleString('fa-IR', {
                useGrouping: false,
              })}{' '}
              ستاره
            </p>
          </span>
        </div>
        <div className="flex items-start justify-start gap-[4px]">
          <Icon name={LocationYellowIcon} md className="mt-[2px]" />
          <p className="text-txt-500 self-stretch text-right text-[18px]">
            {reserveInfo.accommodation.address}
          </p>
        </div>
        <div className="flex w-full flex-col items-center justify-start gap-[16px] lg:flex-row">
          <div className="flex-start w-full gap-[4px] lg:w-auto text-nowrap">
            <Icon name={CalendarIconV3} md className="icon-txt-500" />
            <p className="self-stretch text-right text-[16px] text-[#505050]">
              {moment(reserveInfo.input.checkin, 'YYYY/MM/DD').format('jYYYY/jMM/jDD')} -{' '}
              {moment(reserveInfo.input.checkout, 'YYYY/MM/DD').format('jYYYY/jMM/jDD')}
            </p>
          </div>
          <div className="flex-start w-full gap-[4px] lg:w-auto text-nowrap">
            <Icon name={UsersFillIcon} md className="icon-txt-500" />
            <p className="self-stretch text-right text-[16px] text-[#505050]">
              {reserveInfo.input.adults_count} بزرگسال{' '}
              {reserveInfo.input.babys_count ? `${reserveInfo.input.babys_count} کودک` : ''}
            </p>
          </div>
          <div className="flex-start w-full gap-[4px] lg:w-auto text-nowrap">
            <Icon name={MoonIcon} md className="icon-txt-500" />
            <p className="self-stretch text-right text-[16px] text-[#505050]">
              {reserveInfo.stays_count} شب
            </p>
          </div>
          {reserveInfo?.accommodation.room ? (
            <div className="flex-start w-full gap-[4px] lg:w-auto">
              <Icon name={DoorIcon} md className="icon-txt-500" />
              <p className="self-stretch text-right text-[16px] text-[#505050]">
                {reserveInfo.accommodation.room.name}
                {'  '}
                {reserveInfo.accommodation.room.max_capacity} نفره
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export default AccommodationReservationCard;
