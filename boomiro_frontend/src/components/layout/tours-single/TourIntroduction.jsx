import Icon from '@/components/ui/icon';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/shadcn/avatar';
import {
  AccommodateIcon,
  CalendarDaysIcon,
  ClockIcon,
  CupIcon,
  DirectDownIcon,
  DirectUpIcon,
  MapIcon,
  UserIcon,
  UsersGroupIcon,
} from '@/icons';

import Image from 'next/image';

function TourIntroduction({
  title,
  tourClass,
  tourLeader,
  description,
  durationDays,
  nights,
  departureAt,
  originCity,
  destinationCities,
  accommodationType,
  transportType,
  transportDetail,
  minAge,
  maxAge,
  capacity,
  difficultyLevel,
  difficultyLevelLabel,
}) {
  const formattedDeparture = new Date(departureAt).toLocaleDateString('fa-IR');

  const destinationNames = destinationCities.map(city => city.name).join('، ');

  return (
    <section className="my-6 w-full rounded-2xl border border-[#E0E6F2] bg-white px-[21px] py-[30px]">
      <div className="w-full md:flex md:items-center md:justify-between">
        <div>
          <p className="text-2xl font-bold lg:pb-6">{title}</p>
          <div className="flex flex-col gap-2 pt-2 text-base font-[400] lg:flex-row lg:items-center lg:gap-8 lg:pt-0 lg:text-[18px]">
            {/* <p>4 روزه، به همراه پرواز، هتل و ترانسفر فرودگاهی</p> */}
            <p className="flex items-center gap-1">
              <span>
                <Icon name={CupIcon} className={'mb-1 w-5 sm:w-6'} />
              </span>
              کلاس تور: <span>{tourClass}</span>
            </p>
          </div>
        </div>
        <div className="mb-auto flex gap-[12px] pt-3 md:pt-0">
          <Avatar className="flex-center !h-[60px] !w-[60px] md:!h-[80px] md:!w-[80px]">
            <AvatarImage src={tourLeader?.avatar} />
            <AvatarFallback>
              <Image
                src={'/assets/img/avatar-default.png'}
                width={80}
                height={80}
                className="h-full w-full object-cover"
                alt="avatar"
              />
            </AvatarFallback>
          </Avatar>
          <div className="flex-center flex-col gap-[4px] text-nowrap">
            <p className="self-stretch text-right text-[14px] font-[600] text-[#000] md:text-[20px]">
              {tourLeader?.name}
            </p>
            <p className="self-stretch text-right text-[12px] font-[600] text-[#000] md:text-[14px]">
              مجری تور
            </p>
          </div>
        </div>
      </div>
      <p className="sm:text-normal pt-6 pb-[21px] text-justify text-[14px] font-[400] md:text-base">
        {description}
      </p>

      {/* divider */}
      <div className="bg-back-500 h-[1px] w-full"></div>

      {/* <div className="flex flex-col flex-wrap gap-x-[41px] gap-y-[15px] pt-[23px] pb-[21px] sm:flex-row sm:items-center lg:gap-x-[81px] lg:gap-y-[23px]"> */}
      <div className="grid grid-cols-1 gap-x-[41px] gap-y-[15px] pt-[23px] pb-[21px] md:grid-cols-2 lg:grid-cols-4 lg:gap-x-[81px] lg:gap-y-[23px]">
        <div className="flex items-center gap-2 whitespace-nowrap">
          <Icon name={ClockIcon} className={'icon-dark-gray'} />
          <p>
            <span className="pl-1">مدت سفر: </span>
            {nights ? `${nights} شب و ` : ''} {durationDays} روز
          </p>
        </div>
        <div className="flex items-center gap-2 whitespace-nowrap">
          <Icon name={CalendarDaysIcon} />
          <p>
            <span className="pl-1">تاریخ رفت: </span>
            {formattedDeparture}
          </p>
        </div>
        <div className="flex items-center gap-2 whitespace-nowrap">
          <Icon name={DirectUpIcon} />
          <p>
            <span className="pl-1">مبدا: </span>
            {originCity?.name}
          </p>
        </div>
        <div className="flex items-center gap-2 whitespace-nowrap">
          <Icon name={DirectDownIcon} />
          <p>
            <span className="pl-1">مقصد: </span>
            {destinationNames}
          </p>
        </div>

        <div className="flex items-center gap-2 whitespace-nowrap">
          <Icon name={AccommodateIcon} />
          <p>
            <span className="pl-1">نوع اقامت: </span>
            {accommodationType || 'ندارد'}
          </p>
        </div>

        <div className="flex items-center gap-2 whitespace-nowrap">
          <Icon name={ClockIcon} className={'icon-dark-gray'} />
          <p>
            <span className="pl-1">حمل و نقل: </span>
            {transportType} {transportDetail}
          </p>
        </div>
        <div className="flex items-center gap-2 whitespace-nowrap">
          <Icon name={UserIcon} className={'icon-dark-gray h-6 w-6'} />
          <p>
            <span className="pl-1">رده سنی: </span>
            {minAge && maxAge
              ? `از ${minAge} تا ${maxAge} سال`
              : minAge
                ? `بالای ${minAge} سال`
                : maxAge
                  ? `تا ${maxAge} سال`
                  : 'مناسب تمام سنین'}
          </p>
        </div>
        <div className="flex items-center gap-2 whitespace-nowrap">
          <Icon name={UsersGroupIcon} />
          <p>
            <span className="pl-1">اندازه گروه: </span>
            {capacity} نفر
          </p>
        </div>
        <div className="flex items-start gap-2 sm:items-center lg:text-nowrap">
          <Icon name={MapIcon} />
          <p className="flex items-center justify-start gap-[4px]">
            <span className="pl-1">درجه سختی: </span> {difficultyLevel} از 5
            <span className="text-[12px] font-normal">({difficultyLevelLabel})</span>
          </p>
        </div>
      </div>
    </section>
  );
}

export default TourIntroduction;
