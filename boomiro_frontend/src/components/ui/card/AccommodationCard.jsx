'use client';

import Image from 'next/image';

import Icon from '../icon';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowWhiteLeftIcon,
  BuildingIcon,
  HomeBoldIcon,
  HomeOneIcon,
  HomeThreeIcon,
  HomeTwoIcon,
  HouseYellowIcon,
  InformationGreenIcon,
  LocationYellowIcon,
  StarIcon,
} from '@/icons';
import { Avatar, AvatarFallback, AvatarImage } from '../shadcn/avatar';

import { cn } from '@/lib/utils';
import Link from 'next/link';
import useEmblaCarousel from 'embla-carousel-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { usePublicStore } from '@/app/store/publicStore';
import { useRouter } from 'next/navigation';
import { Tooltip, TooltipContent, TooltipTrigger } from '../shadcn/tooltip';

function AccommodationCard({ className, accommodation, withSlider, variant }) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: false,
    align: 'start',
    direction: 'rtl',
  });
  const [prevBtnDisabled, setPrevBtnDisabled] = useState(true);
  const [nextBtnDisabled, setNextBtnDisabled] = useState(true);
  const [selectedSlide, setSelectedSlide] = useState(0);
  const [images, setImages] = useState([]);
  const setTargetCardId = usePublicStore(state => state.setTargetCardId);
  const router = useRouter();

  const onPrevButtonClick = useCallback(
    e => {
      e.preventDefault();
      e.stopPropagation();
      if (!emblaApi) return;
      emblaApi.scrollPrev();
    },
    [emblaApi],
  );

  const onNextButtonClick = useCallback(
    e => {
      e.preventDefault();
      e.stopPropagation();

      if (!emblaApi) return;
      emblaApi.scrollNext();
    },
    [emblaApi],
  );

  const onSelect = useCallback(emblaApi => {
    setPrevBtnDisabled(!emblaApi.canScrollPrev());
    setNextBtnDisabled(!emblaApi.canScrollNext());
    setSelectedSlide(emblaApi.selectedScrollSnap());
  }, []);

  useEffect(() => {
    setImages(accommodation?.images?.map(item => item.url) ?? []);
    setSelectedSlide(0);
    if (!emblaApi) return;

    onSelect(emblaApi);
    emblaApi.on('reInit', onSelect).on('select', onSelect);
  }, [accommodation?.images, emblaApi, onSelect]);

  if (variant === 'profile') {
    return (
      <div
        onClick={() => {
          router.push(`/accommodations/${accommodation.id}`);
        }}
        className={cn(
          'group flex w-full cursor-pointer flex-col items-center gap-[12px] rounded-[16px] bg-[#F9FBFC] p-[8px] shadow-[0px_4px_24px_-4px_rgba(0,0,0,0.16)] select-none',
          className,
        )}
      >
        <div className="flex w-full gap-[8px]">
          {/* Image */}
          <div className="flex-center relative h-full max-h-[140px] w-[98px] min-w-[98px] overflow-hidden rounded-[16px]">
            <Image
              src={accommodation?.main_image || '/assets/img/sample/sample-img3.png'}
              alt="accommodation image"
              fill
              className="h-full w-full rounded-[16px] object-cover"
            />
          </div>
          {/* Details */}
          <div className="flex w-full flex-col items-start gap-[6px] pt-[6px]">
            <p className="text-txt-900 line-clamp-1 w-full truncate text-[14px] font-[600]">
              {accommodation?.name || 'اقامتگاه یار و دلدار مینایی'}
            </p>
            <div className="flex-center gap-[4px]">
              <Avatar className="flex-center !h-[35px] !w-[35px]">
                <AvatarImage src={accommodation?.boombaan?.avatar} />
                <AvatarFallback>
                  <Image
                    src={'/assets/img/avatar-default.png'}
                    width={35}
                    height={35}
                    className="h-full w-full object-cover"
                    alt="avatar"
                  />
                </AvatarFallback>
              </Avatar>
              <p className="text-txt-500 text-right text-[12px]">
                {accommodation?.boombaan?.full_name || 'ستاره مرادی نصب'}
              </p>
            </div>
            <div className="bg-back-50 flex w-full flex-col gap-[8px] p-[8px]">
              <div className="flex-between w-full gap-[4px]">
                <div className="flex-start gap-[6px]">
                  <Icon name={LocationYellowIcon} />
                  <p className="text-txt-500 line-clamp-1 text-right text-[12px]">
                    {accommodation?.address || 'گیلان , شفت , تکرم'}
                  </p>
                </div>
                {accommodation?.rate ? (
                  <div className="flex-start gap-[4px]">
                    <Icon name={StarIcon} />
                    <p className="text-txt-500 line-clamp-1 text-right text-[12px] whitespace-nowrap">
                      {`${accommodation?.rate} امتیاز`}
                    </p>
                  </div>
                ) : null}
              </div>
              <div className="flex-start gap-[6px]">
                <Icon name={HouseYellowIcon} />
                <p className="text-txt-500 line-clamp-1 text-right text-[12px]">
                  {accommodation?.type === 'ecolodge'
                    ? `${accommodation?.rooms?.length} خوابه`
                    : null}
                  .{accommodation?.area || '200 '} متر.ظرفیت{' '}
                  {accommodation?.standard_capacity || '2'} نفر
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* More details */}
        <div className="flex w-full flex-col gap-[8px]">
          <div className="flex-between bg-back-200 h-[40px] w-full gap-[8px] rounded-[16px] p-[2px_4px]">
            <div className="flex flex-col items-center">
              {accommodation?.discount_price ? (
                <p className="text-error-500 w-full text-right text-[12px] line-through">
                  {Number(accommodation?.price).toLocaleString('fa-IR')}
                </p>
              ) : null}
              <p className="text-txt-500 line-clamp-1 text-right text-[12px]">
                {accommodation?.final_price
                  ? Number(accommodation?.final_price).toLocaleString('fa-IR')
                  : Number(accommodation?.price).toLocaleString('fa-IR')}
                تومان به ازای هر شب
              </p>
            </div>
            <button className="flex-center bg-brand-secondary h-[24px] w-[24px] cursor-pointer rounded-full text-white">
              <Icon name={ArrowWhiteLeftIcon} />
            </button>
          </div>
          <div className="flex-start flex-wrap gap-[8px]">
            {accommodation?.reservations_count > 50 ? (
              <div className="flex-center h-[30px] w-[100px] gap-[8px] rounded-[32px] bg-[#DFFBFA] p-[5px_8px]">
                <p className="text-brand-primary text-right text-[12px]">{`${accommodation?.reservations_count} رزرو موفق`}</p>
              </div>
            ) : null}
            {!accommodation?.requires_approval ? (
              <div className="flex-center bg-success-100 w-[100px] gap-[4px] rounded-full px-[8px] py-[4px]">
                <Icon name={InformationGreenIcon} />
                <p className="text-success-500 text-right text-[14px]">رزرو فوری</p>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={() => {
        router.push(`/accommodations/${accommodation.id}`);
      }}
      onMouseEnter={() => {
        setTargetCardId(accommodation?.id);
        router.prefetch(`/accommodations/${accommodation?.id}`);
      }}
      onMouseLeave={() => setTargetCardId(null)}
      className={cn(
        'group flex w-full cursor-pointer flex-col gap-[10px] rounded-[16px] bg-white p-[10px] shadow-[0_4px_18px_-8px_rgba(0,0,0,0.14)] select-none',
        'md:items-center md:bg-[#F9FBFC] md:p-[12px] md:shadow-[0px_4px_24px_-4px_rgba(0,0,0,0.16)] lg:h-[391px]',
        className,
      )}
    >
      <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-[14px] md:h-[164px] md:rounded-[16px]">
        {!accommodation?.requires_approval ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="absolute right-2 bottom-2 z-10 flex md:bottom-0">
                <div className="flex-center max-w-[100px] gap-[4px] rounded-full bg-success-100/95 px-[8px] py-[4px] shadow-sm backdrop-blur-[2px]">
                  <Icon name={InformationGreenIcon} />
                  <p className="text-success-500 text-right text-[11px] md:text-[14px]">رزرو فوری</p>
                </div>
              </div>
            </TooltipTrigger>
            <TooltipContent
              className="text-txt-900 border-input relative right-1/5 w-[60%] border !bg-white shadow-lg"
              arrowClassName="bg-white fill-white"
            >
              این اقامتگاه در تاریخ های مشخص شده در تقویم, بدون تایید میزبان قابل رزرو است.
            </TooltipContent>
          </Tooltip>
        ) : null}
        {accommodation?.boombaan?.active_accommodations_count > 1 ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="absolute right-2 bottom-2 z-10 flex md:bottom-0">
                <div className="flex-center max-w-[100px] gap-[4px] rounded-full bg-white/95 px-[8px] py-[4px] shadow-sm backdrop-blur-[2px]">
                  <Icon name={HomeBoldIcon} className="icon-txt-900 h-[14px] w-[14px] md:h-[16px] md:w-[16px]" />
                  <p className="text-txt-900 text-right text-[11px] md:text-[14px]">
                    {accommodation?.boombaan.active_accommodations_count} اقامتگاه
                  </p>
                </div>
              </div>
            </TooltipTrigger>
            <TooltipContent
              className="text-txt-900 border-input relative right-1/5 w-[60%] border !bg-white shadow-lg"
              arrowClassName="bg-white fill-white"
            >
              این بومبان {accommodation?.boombaan?.active_accommodations_count} اقامتگاه فعال ارائه
              میدهد.
            </TooltipContent>
          </Tooltip>
        ) : null}

        {withSlider ? (
          <div className="accommodation-card-slider flex-center relative h-full w-full overflow-hidden rounded-[inherit]">
            <div className="embla flex-center h-full w-full" dir="rtl">
              <div className="embla__viewport h-full w-full" ref={emblaRef}>
                <div className="embla__container h-full">
                  {images.map((item, index) => (
                    <div className="embla__slide h-full" key={index}>
                      <div className="relative h-full w-full overflow-hidden rounded-[inherit]">
                        <Image
                          src={item || '/assets/img/sample/sample-img3.png'}
                          alt="accommodation image"
                          width={269}
                          height={164}
                          className="h-full w-full object-cover object-center"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            {images?.length > 1 ? (
              <>
                <div className="absolute bottom-2 left-1/2 z-10 flex -translate-x-1/2 gap-1.5 md:hidden">
                  {images.map((_, index) => (
                    <span
                      key={index}
                      className={cn(
                        'h-1.5 rounded-full bg-white/70 transition-all',
                        index === selectedSlide ? 'w-4 bg-white' : 'w-1.5',
                      )}
                    />
                  ))}
                </div>
                <div className="embla__buttons absolute top-1/2 flex w-full -translate-y-1/2 justify-between px-2 opacity-90 transition-opacity duration-300 md:opacity-0 md:group-hover:opacity-100">
                  <button
                    className="embla__button embla__button--prev h-[30px] w-[30px] cursor-pointer rounded-[8px] bg-[#404040]"
                    type="button"
                    onClick={e => onPrevButtonClick(e)}
                    disabled={prevBtnDisabled}
                  >
                    <Icon
                      name={ArrowRightIcon}
                      className={prevBtnDisabled ? 'icon-txt-500' : 'icon-disabled'}
                    />
                  </button>
                  <button
                    className="embla__button embla__button--next h-[30px] w-[30px] cursor-pointer rounded-[8px] bg-[#404040]"
                    type="button"
                    onClick={e => onNextButtonClick(e)}
                    disabled={nextBtnDisabled}
                  >
                    <Icon
                      name={ArrowLeftIcon}
                      className={nextBtnDisabled ? 'icon-txt-500' : 'icon-disabled'}
                    />
                  </button>
                </div>
              </>
            ) : null}
          </div>
        ) : (
          <Image
            src={accommodation?.main_image || '/assets/img/sample/sample-img3.png'}
            alt="accommodation image"
            width={269}
            height={164}
            className="h-full w-full object-cover object-center"
          />
        )}
      </div>

      <div className="flex w-full flex-col items-start gap-[8px]">
        <p className="text-txt-900 line-clamp-2 w-full text-[14px] leading-[1.4] font-[600] md:line-clamp-1 md:w-[99%]">
          {accommodation?.name || 'اقامتگاه یار و دلدار مینایی'}
        </p>

        <div className="flex-between w-full gap-[8px]">
          <div className="flex min-w-0 flex-1 items-center gap-[6px]">
            <Avatar className="flex-center !h-[32px] !w-[32px] shrink-0 md:!h-[35px] md:!w-[35px]">
              <AvatarImage src={accommodation?.boombaan?.avatar} />
              <AvatarFallback>
                <Image
                  src={'/assets/img/avatar-default.png'}
                  width={35}
                  height={35}
                  className="h-full w-full object-cover"
                  alt="avatar"
                />
              </AvatarFallback>
            </Avatar>
            <p className="text-txt-500 line-clamp-1 min-w-0 text-right text-[12px]">
              {accommodation?.boombaan?.full_name || 'ستاره مرادی نصب'}
            </p>
          </div>
          {accommodation?.reservations_count > 50 ? (
            <div className="flex-center h-[28px] shrink-0 gap-[4px] rounded-[32px] bg-[#DFFBFA] px-[8px] py-[4px] md:h-[30px] md:w-[100px] md:gap-[8px] md:p-[5px_8px]">
              <p className="text-brand-primary text-right text-[11px] md:text-[12px]">{`${accommodation?.reservations_count} رزرو موفق`}</p>
            </div>
          ) : null}
        </div>

        <div className="flex-between w-full gap-[8px]">
          <div className="flex min-w-0 flex-1 items-start gap-[6px]">
            <Icon name={LocationYellowIcon} className="mt-[1px] shrink-0" />
            <p className="text-txt-500 line-clamp-1 text-right text-[12px]">
              {accommodation?.address || 'گیلان , شفت , تکرم'}
            </p>
          </div>
          {accommodation?.rate ? (
            <div className="flex shrink-0 items-center gap-[4px]">
              <Icon name={StarIcon} />
              <p className="text-txt-500 text-right text-[12px] whitespace-nowrap">
                {`${accommodation?.rate} امتیاز`}
              </p>
            </div>
          ) : null}
        </div>

        <div className="flex-start w-full gap-[6px]">
          <Icon name={HouseYellowIcon} className="shrink-0" />
          <p className="text-txt-500 line-clamp-1 text-right text-[12px]">
            {accommodation?.type === 'ecolodge' ? `${accommodation?.rooms?.length} خوابه` : null}.
            {accommodation?.area || '200 '} متر.ظرفیت {accommodation?.standard_capacity || '2'}{' '}
            نفر
          </p>
        </div>

        <div className="flex-between bg-back-200 mt-[4px] h-[40px] w-full gap-[8px] rounded-[14px] p-[4px_6px] md:mt-[14px] md:rounded-[16px] md:p-[2px_4px]">
          <div className="flex min-w-0 flex-1 flex-col justify-center overflow-hidden pe-[4px]">
            {accommodation?.discount_price ? (
              <p className="text-error-500 w-full truncate text-right text-[11px] leading-none line-through md:text-[12px]">
                {Number(accommodation?.price).toLocaleString('fa-IR')}
              </p>
            ) : null}
            <p className="text-txt-500 w-full truncate text-right text-[12px] leading-[1.35]">
              {accommodation?.final_price
                ? Number(accommodation?.final_price).toLocaleString('fa-IR')
                : Number(accommodation?.price).toLocaleString('fa-IR')}
              {' تومان به ازای هر شب'}
            </p>
          </div>
          <span
            aria-hidden="true"
            className="flex-center bg-brand-secondary size-[28px] min-h-[28px] min-w-[28px] shrink-0 rounded-full text-white md:size-[24px] md:min-h-[24px] md:min-w-[24px]"
          >
            <Icon name={ArrowWhiteLeftIcon} className="[&_svg]:!h-[9px] [&_svg]:!w-[11px]" />
          </span>
        </div>
      </div>
    </div>
  );
}

export default AccommodationCard;
