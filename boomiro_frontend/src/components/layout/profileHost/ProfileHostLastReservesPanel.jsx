'use client';

import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CalendarIcon,
  LocationIcon,
  MoonIcon,
  UsersFillIcon,
} from '@/icons';
import useEmblaCarousel from 'embla-carousel-react';
import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';
import moment from 'jalali-moment';
import Icon from '@/components/ui/icon';

function ProfileHostLastReservesPanel({ lastReservations, activeRole }) {
  const [reservations, setReservations] = useState(lastReservations.data);

  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: false,
    direction: 'rtl',
  });
  const [prevBtnDisabled, setPrevBtnDisabled] = useState(true);
  const [nextBtnDisabled, setNextBtnDisabled] = useState(true);

  const onPrevButtonClick = useCallback(() => {
    if (!emblaApi) return;
    emblaApi.scrollPrev();
  }, [emblaApi]);

  const onNextButtonClick = useCallback(() => {
    if (!emblaApi) return;
    emblaApi.scrollNext();
  }, [emblaApi]);

  const onSelect = useCallback(emblaApi => {
    setPrevBtnDisabled(!emblaApi.canScrollPrev());
    setNextBtnDisabled(!emblaApi.canScrollNext());
  }, []);

  useEffect(() => {
    if (!emblaApi) return;

    onSelect(emblaApi);
    emblaApi.on('reInit', onSelect).on('select', onSelect);
  }, [emblaApi, onSelect]);

  // گروه‌بندی دوتایی برای اسلایدها
  const slidesData = reservations?.reduce((acc, current, index) => {
    if (index % 2 === 0) {
      acc.push([current]);
    } else {
      acc[acc.length - 1].push(current);
    }
    return acc;
  }, []);

  return (
    <div className="flex-center bg-back-100 w-full flex-col gap-[16px] rounded-[16px] p-[25px_20px]">
      <div className="flex-between w-full">
        <p className="text-txt-900 text-center text-[18px] font-[600]">آخرین رزرو ها</p>
        <div className="embla-arrow-buttons-v1">
          <div className="embla__buttons">
            <button
              className="embla__button embla__button--prev !h-[32px] !w-[32px] !rounded-[32px]"
              type="button"
              onClick={onPrevButtonClick}
              disabled={prevBtnDisabled}
            >
              <Icon
                name={ArrowRightIcon}
                className={`${prevBtnDisabled ? 'icon-disabled' : 'icon-txt-500'}`}
              />
            </button>
            <button
              className="embla__button embla__button--next !h-[32px] !w-[32px] !rounded-[32px]"
              type="button"
              onClick={onNextButtonClick}
              disabled={nextBtnDisabled}
            >
              <Icon
                name={ArrowLeftIcon}
                className={`${nextBtnDisabled ? 'icon-disabled' : 'icon-txt-500'}`}
              />
            </button>
          </div>
        </div>
      </div>

      {slidesData?.length > 0 ? (
        <div className="embla-arrow-buttons-v1 latest-reserves-slider w-full">
          <div className="embla flex-center" dir="rtl">
            <div className="embla__viewport" ref={emblaRef}>
              <div className="embla__container pb-[10px]">
                {slidesData?.map((pair, index) => (
                  <div key={index} className="embla__slide flex flex-col gap-[10px]">
                    {pair?.map(item => (
                      <div
                        className="flex h-full w-full items-center rounded-[8px] bg-white p-[8px]"
                        key={item.id}
                      >
                        {activeRole === 'tourleader' ? (
                          // Tour reservation card
                          <div className="grid w-full grid-cols-3 gap-[12px]">
                            <div className="relative h-[140px] w-full rounded-[0px_8px_8px_0px]">
                              <Image
                                alt="tour reservation image"
                                src={
                                  item?.subject?.images?.[0]?.url ||
                                  item?.subject?.main_image ||
                                  '/assets/img/sample/sample-img2.png'
                                }
                                fill
                                sizes="100%"
                                className="h-full w-full rounded-[0px_8px_8px_0px] object-cover"
                              />
                            </div>
                            <div className="item-center col-span-2 flex w-full flex-col justify-start gap-[12px]">
                              <div className="w-full border-b border-b-[#D3DBE0] pt-[8px] pb-[10px]">
                                <h2 className="text-[12px] font-[600] text-[#353535]">
                                  {item?.subject?.tour_name}
                                </h2>
                              </div>
                              <div className="flex w-full flex-col items-start justify-start gap-[8px] pb-[10px]">
                                <div className="flex-start w-full gap-[4px]">
                                  <Icon name={UsersFillIcon} className="icon-16 icon-txt-500" />
                                  <p className="text-right text-[10px] font-[600] text-[#757575]">
                                    تعداد شرکت‌کنندگان :{' '}
                                    <span className="text-brand-primary">
                                      {item?.subject?.guests_count || item?.guests?.length} نفر
                                    </span>
                                  </p>
                                </div>
                                <div className="flex-start w-full gap-[4px]">
                                  <Icon name={UsersFillIcon} className="icon-16 icon-txt-500" />
                                  <p className="text-right text-[10px] font-[600] text-[#757575]">
                                    کد پیگیری :{' '}
                                    <span className="text-brand-primary">
                                      {item?.tracking_code}
                                    </span>
                                  </p>
                                </div>
                                <div className="flex-start w-full gap-[4px]">
                                  <Icon name={UsersFillIcon} className="icon-16 icon-txt-500" />
                                  <p className="text-right text-[10px] font-[600] text-[#757575]">
                                    تاریخ ثبت‌نام :{' '}
                                    <span className="text-brand-primary">
                                      {item?.registration_date_persian}
                                    </span>
                                  </p>
                                </div>
                                <div className="flex-start w-full gap-[4px]">
                                  <Icon name={UsersFillIcon} className="icon-16 icon-txt-500" />
                                  <p className="text-right text-[10px] font-[600] text-[#757575]">
                                    سرپرست گروه :{' '}
                                    <span className="text-brand-primary">
                                      {item?.user_details?.full_name}
                                    </span>
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        ) : (
                          // Accommodation reservation card
                          <div className="grid w-full grid-cols-3 gap-[12px]">
                            <div className="relative h-[140px] w-full rounded-[0px_8px_8px_0px]">
                              <Image
                                alt="last reservation image"
                                src={item?.subject?.images[0]?.url}
                                fill
                                sizes="100%"
                                className="h-full w-full rounded-[0px_8px_8px_0px] object-cover"
                              />
                            </div>
                            <div className="item-center col-span-2 flex w-full flex-col justify-start gap-[12px]">
                              <div className="w-full border-b border-b-[#D3DBE0] pt-[8px] pb-[10px]">
                                <h2 className="text-[12px] font-[600] text-[#353535]">
                                  {item?.subject?.accommodation_name}
                                </h2>
                              </div>
                              <div className="flex w-full flex-col items-start justify-start gap-[8px] pb-[10px]">
                                <div className="flex-start w-full gap-[4px]">
                                  <Icon name={UsersFillIcon} className="icon-16 icon-txt-500" />
                                  <p className="text-right text-[10px] font-[600] text-[#757575]">
                                    تعداد مسافرین :{' '}
                                    <span className="text-brand-primary">
                                      {item?.guests?.length} نفر
                                    </span>
                                  </p>
                                </div>
                                <div className="flex-start w-full gap-[4px]">
                                  <Icon name={MoonIcon} className="icon-16 icon-txt-500" />
                                  <p className="text-right text-[10px] font-[600] text-[#757575]">
                                    تعداد شب :{' '}
                                    <span className="text-brand-primary">{item?.nights} شب</span>
                                  </p>
                                </div>
                                <div className="flex-start w-full gap-[4px]">
                                  <Icon name={UsersFillIcon} className="icon-16 icon-txt-500" />
                                  <p className="text-right text-[10px] font-[600] text-[#757575]">
                                    تاریخ ورود و خروج:{' '}
                                    <span className="text-brand-primary">
                                      {`${moment(item.subject.checkin).format('jYYYY/jMM/jDD')}-${moment(item.subject.checkout).format('jYYYY/jMM/jDD')}`}
                                    </span>
                                  </p>
                                </div>
                                <div className="flex-start w-full gap-[4px]">
                                  <Icon name={UsersFillIcon} className="icon-16 icon-txt-500" />
                                  <p className="text-right text-[10px] font-[600] text-[#757575]">
                                    سرپرست مسافرین :{' '}
                                    <span className="text-brand-primary">
                                      {item?.user_details?.full_name}
                                    </span>
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-center">هیچ رزروی وجود ندارد</p>
      )}
    </div>
  );
}

export default ProfileHostLastReservesPanel;
