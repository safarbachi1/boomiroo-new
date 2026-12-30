'use client';
import Icon from '@/components/ui/icon';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  IconButton,
  MoonIcon,
  UsersFillIcon,
  UsersIcon,
} from '@/icons';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import moment from 'jalali-moment';

function ProfileHostLastReservationsMobile({ lastReservations, activeRole }) {
  const [reservations, setReservations] = useState(lastReservations.data);
  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: false,
      align: 'start',
      direction: 'rtl',
    },
    [Autoplay({ playOnInit: true, delay: 10000 })],
  );
  const [prevDisabled, setPrevDisable] = useState(true);
  const [nextDisabled, setNextDisabled] = useState(true);

  const onPrevClick = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const onNextClick = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  const onSelect = useCallback(api => {
    setPrevDisable(!api.canScrollPrev());
    setNextDisabled(!api.canScrollNext());
  }, []);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect(emblaApi);
    emblaApi.on('reInit', onSelect).on('select', onSelect);
  }, [emblaApi, onSelect]);

  return (
    <div className="bg-back-100 my-[32px] flex w-full flex-col items-center justify-center pb-[16px] lg:hidden">
      {/* TITLE  */}
      <div className="flex-between w-full px-[24px] py-[18px]">
        <p className="text-txt-900 text-right text-[18px] font-[600]">آخرین رزرو ها</p>
        <div className="flex-center gap-[8px]">
          <button
            className="flex-center h-[32px] w-[32px] cursor-pointer rounded-full bg-white"
            onClick={onPrevClick}
            disabled={prevDisabled}
          >
            <Icon name={ArrowRightIcon} className="icon-24" />
          </button>
          <button
            className="flex-center h-[32px] w-[32px] cursor-pointer rounded-full bg-white"
            onClick={onNextClick}
            disabled={nextDisabled}
          >
            <Icon name={ArrowRightIcon} className="icon-24 rotate-180" />
          </button>
        </div>
      </div>

      {reservations?.length > 0 ? (
        <div className="last-reservations-slider flex-center relative h-full w-full">
          <div className="embla flex-center w-full !max-w-full" dir="rtl">
            <div className="embla__viewport !block w-full" ref={emblaRef}>
              <div className="embla__container w-full">
                {reservations?.map((item, index) => (
                  <div className="embla__slide !h-[160px] !w-full !max-w-[350px] !pl-0" key={index}>
                    <div className="flex h-full w-full items-center rounded-[8px] bg-white p-[8px]">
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
                                  <span className="text-brand-primary">{item?.tracking_code}</span>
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
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-center text-[18px] font-[600]">هیچ رزروی وجود ندارد</p>
      )}
    </div>
  );
}

export default ProfileHostLastReservationsMobile;
