'use client';

import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BusIcon,
  ClockIcon,
  CloseIcon,
  DatePickerIcon,
  DiscountIcon,
  DocumentIcon,
  LikedFillIcon,
  LikeIcon,
  ToomanIcon,
  UserIconGray,
  UsersIcon,
} from '@/icons';
import Icon from '../icon';
import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import Link from 'next/link';

import { cn } from '@/lib/utils';
import { usePublicStore } from '@/app/store/publicStore';
import toast from 'react-hot-toast';
import { getToken } from '@/lib/server/actions/cookies';
import { toggleFavorites } from '@/lib/server/actions/general';
import { SpinLoading } from '../loading';

/**
 * badge کم‌حجم روی عکس تور: شیشه‌ی تیره‌ی نیمه‌شفاف به‌جای پیل تو‌پُر رنگی،
 * بدون آیکون — متن خودش گویاست و آیکون فقط سطح عکس را می‌پوشاند.
 * `accent` یک نقطه‌ی کوچک به رنگ برند اضافه می‌کند برای badgeی که پیام فروش دارد.
 */
function TourImageBadge({ children, accent = false }) {
  return (
    <span className="flex items-center gap-[5px] rounded-full bg-black/45 px-[9px] py-[3px] text-[11px] font-[500] text-white backdrop-blur-[2px]">
      {accent && <span className="bg-brand-secondary h-[5px] w-[5px] rounded-full" />}
      {children}
    </span>
  );
}

function TourCard({ tourDetail, variant, className }) {
  console.log('Tour detail :', tourDetail);

  const [isLiked, setIsLiked] = useState(tourDetail?.is_favorited);
  const [isLoading, setIsLoading] = useState(false);
  const setShowLogin = usePublicStore(state => state.setShowLogin);

  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: false,
    align: 'start',
    direction: 'rtl',
    watchDrag: false,
  });
  const [prevBtnDisabled, setPrevBtnDisabled] = useState(true);
  const [nextBtnDisabled, setNextBtnDisabled] = useState(true);
  const [images, setImages] = useState([]);

  const handleLikeClick = async () => {
    if (isLoading) return;

    setIsLoading(true);
    const token = await getToken();
    if (!token) {
      toast.error('لطفا ابتدا وارد حساب کاربری خود شوید!');
      setShowLogin(true);
      return;
    }

    const endpoint = isLiked ? 'remove' : 'add';
    const { submitRes, submitErr } = await toggleFavorites(endpoint, token, {
      type: 'tours',
      id: tourDetail?.id,
    });

    if (submitRes.ok) {
      setIsLiked(prevState => !prevState);
      setIsLoading(false);
    } else if (submitErr) {
      toast.error('در برقراری ارتباط با سرور با مشکل مواجه شدیم!');
    }
  };

  useEffect(() => {
    if (tourDetail) {
      const allImages = [
        tourDetail?.main_image,
        ...(tourDetail?.images?.map(item => item.url) || []),
      ].filter(Boolean);
      setImages(allImages.length ? allImages : ['/assets/img/sample/sample-img2.png']);
    } else {
      setImages(['/assets/img/sample/sample-img2.png']);
    }

    if (!emblaApi) return;

    const onSelect = api => {
      setPrevBtnDisabled(!api.canScrollPrev());
      setNextBtnDisabled(!api.canScrollNext());
    };

    onSelect(emblaApi);
    emblaApi.on('reInit', onSelect).on('select', onSelect);

    return () => {
      if (emblaApi) emblaApi.off('reInit', onSelect).off('select', onSelect);
    };
  }, [emblaApi, tourDetail]);

  const onPrevButtonClick = useCallback(
    e => {
      e.stopPropagation();
      if (!emblaApi) return;
      emblaApi.scrollPrev();
    },
    [emblaApi],
  );

  const onNextButtonClick = useCallback(
    e => {
      e.stopPropagation();
      if (!emblaApi) return;
      emblaApi.scrollNext();
    },
    [emblaApi],
  );

  const formatNumber = num =>
    typeof num === 'number' ? Number(num).toLocaleString('fa-IR') : null;

  const getTitle = () => tourDetail?.title || 'عنوان تور مشخص نشده';
  const getPrice = () => formatNumber(tourDetail?.base_price) || 'قیمت نامشخص';
  const getDate = () => tourDetail?.departure_at_shamsi || 'تاریخ اعلام نشده';
  const getNights = () => tourDetail?.nights ?? 0;
  const getDays = () => tourDetail?.duration_days ?? 0;
  const getLeader = () => tourDetail?.tour_leader?.full_name || 'مجری نامشخص';
  const getTransportType = () => tourDetail?.transport_type || 'نامشخص';
  const getCapacity = () =>
    tourDetail?.remaining_capacity !== undefined
      ? tourDetail?.remaining_capacity > 0
        ? `${tourDetail.remaining_capacity} نفر`
        : 'ظرفیت تکمیل'
      : 'ظرفیت نامشخص';

  if (variant === 'profile') {
    return (
      <Link
        prefetch
        href={`/tours/${tourDetail?.id}`}
        className={cn(
          'group flex w-full min-w-[293px] cursor-pointer flex-col gap-[12px] rounded-[16px] border border-[#D3DBE0] bg-white p-[8px] pb-[12px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.08)] select-none',
          className,
        )}
      >
        <div className="flex items-end gap-[8px]">
          {/* image container */}
          <div className="flex-center relative h-[120px] w-[94px] min-w-[94px] overflow-hidden rounded-[8px]">
            <Image
              src={images[0]}
              alt={getTitle()}
              fill
              sizes="100%"
              className="h-full w-full rounded-[8px] object-cover"
            />
          </div>
          {/* Link and main details */}
          <div className="flex w-full flex-col gap-[6px]">
            <p className="text-one-line text-brand-primary w-full self-start overflow-hidden text-right text-[14px] font-[600] overflow-ellipsis">
              {getTitle()}
            </p>
            <div className="flex-between w-full rounded-[8px] bg-[#DFFBFA] px-[8px] py-[4px]">
              <p className="text-txt-500 text-right text-[12px]"> قیمت </p>
              <div className="flex-center flex-col">
                <div className="flex-center gap-[4px]">
                  <p className="text-brand-primary text-[14px] font-[600]">{getPrice()}</p>
                  <Icon name={ToomanIcon} />
                </div>
              </div>
            </div>
            <div className="bg-back-50 flex w-full flex-col gap-[8px] rounded-[8px] px-[8px] py-[4px]">
              <div className="flex-between w-full">
                <div className="flex-start gap-[4px]">
                  <Icon name={DatePickerIcon} className="h-[16px] w-[16px]" />
                  <p className="text-txt-500 line-clamp-1 text-right text-[12px]">{getDate()}</p>
                </div>
                <div className="flex-start gap-[4px]">
                  <Icon name={ClockIcon} className="h-[16px] w-[16px]" />
                  <p className="text-txt-500 line-clamp-1 text-right text-[12px]">
                    {tourDetail?.nights ? <span>{getNights()} شب و</span> : null}
                    <span>{getDays()}</span> روز
                  </p>
                </div>
              </div>
              {/* <div className="flex-start w-full gap-[4px]">
                <Icon name={UserIconGray} className="h-[16px] w-[16px]" />
                <p className="text-txt-500 text-right text-[12px]">
                  مجری تور : <span>{getLeader()}</span>
                </p>
              </div> */}
              <div className="flex-start w-full gap-[16px]">
                <div className="flex-start gap-[4px]">
                  <Icon name={BusIcon} />
                  <p className="text-txt-500 text-right text-[14px]">
                    حمل و نقل : <span>{getTransportType()}</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* other details (tags) */}
        <div className="flex w-full flex-wrap gap-[8px]">
          {tourDetail?.is_group_allowed && (
            <div className="flex-start bg-error-100 gap-[4px] rounded-[6px] px-[8px] py-[4px]">
              <Icon name={DocumentIcon} className="h-[16px] w-[16px]" />
              <p className="text-error-500 text-[12px]">تور گروهی</p>
            </div>
          )}
          <div className="flex-start bg-primary-tint-50 gap-[4px] rounded-[6px] px-[8px] py-[4px]">
            <Icon name={UsersIcon} className="h-[16px] w-[16px]" />
            <p className="text-brand-primary text-[12px]">{getCapacity()}</p>
          </div>
          {tourDetail?.last_minute && !tourDetail?.is_expired && (
            <div className="flex-start bg-secondary-tint-50 gap-[4px] rounded-[6px] px-[8px] py-[4px]">
              <Icon name={DiscountIcon} className="h-[16px] w-[16px]" />
              <p className="text-brand-secondary text-[12px]">تور لحظه آخری</p>
            </div>
          )}
          {tourDetail?.is_expired_or_full && (
            <div className="grid grid-cols-2 gap-[4px]">
              {tourDetail?.is_expired && (
                <div className="flex-start gap-[4px] rounded-[6px] bg-red-400 px-[8px] py-[4px]">
                  <Icon name={CloseIcon} className="icon-white h-[16px] w-[16px]" />
                  <p className="text-[12px] text-white">منقضی شده</p>
                </div>
              )}
            </div>
          )}
        </div>
      </Link>
    );
  }

  return (
    <div
      className={cn(
        'group flex h-[363px] w-full max-w-[293px] min-w-[289px] cursor-pointer flex-col items-center rounded-[16px] border border-[#D3DBE0] bg-white shadow-[0px_4px_4px_0px_rgba(0,0,0,0.08)] select-none lg:h-[400px] lg:min-w-[293px]',
        className,
      )}
    >
      <div className="relative h-[256px] w-full overflow-hidden rounded-[16px] p-[8px]">
        {/* like button */}
        <button
          className="flex-center bg-primary-tint-50 absolute top-4 right-4 z-10 h-[24px] w-[24px] cursor-pointer rounded-full p-[4px] opacity-[0.8]"
          onClick={handleLikeClick}
        >
          {isLoading ? (
            <SpinLoading className="!h-[15px] !w-[15px] border-2 border-[#005FF0]" />
          ) : (
            <Icon name={isLiked ? LikedFillIcon : LikeIcon} />
          )}
        </button>

        {/* image container */}
        <div className="tour-card-slider flex-center relative h-full w-full">
          <div className="embla h-full w-full" dir="rtl" ref={emblaRef}>
            <div className="embla__container h-full w-full">
              {images.map((img, index) => (
                <div className="embla__slide relative rounded-[16px] !pl-0" key={index}>
                  <Image
                    src={img}
                    alt={getTitle()}
                    fill
                    sizes="100%"
                    className="!relative h-full w-full rounded-[16px] object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
          {images.length > 1 && (
            <>
              <button
                className="flex-center absolute top-1/2 right-2 h-[30px] w-[30px] -translate-y-1/2 cursor-pointer rounded-[8px] bg-[#404040] opacity-0 shadow-lg transition-all duration-300 group-hover:opacity-100 hover:scale-105"
                type="button"
                onClick={onPrevButtonClick}
                disabled={prevBtnDisabled}
              >
                <Icon
                  name={ArrowRightIcon}
                  className={prevBtnDisabled ? 'icon-txt-500' : 'icon-disabled'}
                />
              </button>

              <button
                className="flex-center absolute top-1/2 left-2 h-[30px] w-[30px] -translate-y-1/2 cursor-pointer rounded-[8px] bg-[#404040] opacity-0 shadow-lg transition-all duration-300 group-hover:opacity-100 hover:scale-105"
                type="button"
                onClick={onNextButtonClick}
                disabled={nextBtnDisabled}
              >
                <Icon
                  name={ArrowLeftIcon}
                  className={nextBtnDisabled ? 'icon-txt-500' : 'icon-disabled'}
                />
              </button>
            </>
          )}
        </div>
        {/* پرده‌ی نرم پایین عکس — متن badgeها را روی عکس‌های روشن هم خوانا می‌کند
            بدون اینکه مثل پیل‌های تو‌پُر جلوی تصویر را بگیرد */}
        <div className="pointer-events-none absolute inset-x-[8px] bottom-[8px] z-[5] h-[88px] rounded-b-[16px] bg-gradient-to-t from-black/55 via-black/15 to-transparent" />

        {/* badgeهای روی عکس */}
        <div className="absolute right-4 bottom-4 left-4 z-10 flex flex-wrap items-center gap-[6px]">
          {tourDetail?.is_expired ? (
            <span className="rounded-full bg-red-500/95 px-[9px] py-[3px] text-[11px] font-[500] text-white">
              منقضی شده
            </span>
          ) : (
            <>
              {tourDetail?.is_group_allowed && <TourImageBadge>تور گروهی</TourImageBadge>}
              <TourImageBadge>{getCapacity()}</TourImageBadge>
              {tourDetail?.last_minute && <TourImageBadge accent>لحظه آخری</TourImageBadge>}
            </>
          )}
        </div>
      </div>

      <Link
        prefetch
        href={`/tours/${tourDetail?.id}`}
        className="flex-start mt-[12px] w-full flex-1 flex-col gap-[14px] px-[12px] pb-[12px]"
      >
        <p className="text-one-line text-brand-primary w-full self-start overflow-hidden text-right text-[18px] font-[600] overflow-ellipsis">
          {getTitle()}
        </p>
        <div className="flex-start w-full gap-[16px]">
          <div className="flex-start gap-[4px]">
            <Icon name={DatePickerIcon} />
            <p className="text-txt-500 text-right text-[14px]">{getDate()}</p>
          </div>
          <div className="flex-start gap-[4px]">
            <Icon name={ClockIcon} className="h-[16px] w-[16px]" />
            <p className="text-txt-500 line-clamp-1 text-right text-[12px]">
              {tourDetail?.nights ? <span>{getNights()} شب و</span> : null}
              <span>{getDays()}</span> روز
            </p>
          </div>
        </div>
        {/* <div className="flex-start w-full gap-[16px]">
          <div className="flex-start gap-[4px]">
            <Icon name={UserIconGray} />
            <p className="text-txt-500 text-right text-[14px]">
              مجری تور : <span>{getLeader()}</span>
            </p>
          </div>
        </div> */}
        <div className="flex-start w-full gap-[16px]">
          <div className="flex-start gap-[4px]">
            <Icon name={BusIcon} />
            <p className="text-txt-500 text-right text-[14px]">
              حمل و نقل : <span>{getTransportType()}</span>
            </p>
          </div>
        </div>
        <div className="flex-start mt-auto w-full flex-col gap-[8px] rounded-[8px] bg-[#DFFBFA] px-[12px] py-[7px]">
          <div className="flex-between w-full gap-[8px]">
            <p className="text-txt-500 shrink-0 text-right text-[14px] whitespace-nowrap">قیمت</p>
            <div className="flex-center flex-col">
              <div className="flex-center gap-[4px] whitespace-nowrap">
                <p className="text-brand-primary text-[15px] font-[600] whitespace-nowrap">{getPrice()}</p>
                <Icon name={ToomanIcon} className="shrink-0" />
              </div>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}

export default TourCard;
