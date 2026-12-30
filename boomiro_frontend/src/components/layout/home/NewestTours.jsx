'use client';

import { TourCard } from '@/components/ui/card';
import Icon from '@/components/ui/icon';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ClockIcon,
  DatePickerIcon,
  DiscountIcon,
  DocumentIcon,
  LikeIcon,
  ToomanIcon,
  UserIcon,
  UserIconGray,
  UsersIcon,
} from '@/icons';
import useEmblaCarousel from 'embla-carousel-react';
import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';
import { RoyalLineDivider } from '@/components/ui/divider';
import { CarouselButtons } from '@/components/ui/button';
function NewestTours({ tours }) {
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

  return (
    <>
      <section className="flex-center w-full flex-col px-[24px] lg:mt-[64px] lg:p-0">
        {/* Title  */}

        {/* DESKTOP  */}
        <section className="hidden flex-col items-center justify-center gap-[4px] lg:flex">
          <h2 className="text-center text-[14px] font-[600] text-[#101828] md:text-[16px] lg:text-[32px] lg:font-[700]">
            جدیدترین تورهای <span className="text-[#159D9B]">بومیرو</span>
          </h2>
          <RoyalLineDivider />
          <p className="text-txt-500 text-[12px] lg:text-[18px]">
            سفر رؤیایی خود را برنامه‌ریزی کنید!
          </p>
        </section>

        {/* MOBILE  */}
        <section className="grid w-full grid-cols-2 items-center justify-center gap-[10px] whitespace-nowrap lg:hidden">
          <div className="flex w-full flex-col items-start justify-center gap-[5px]">
            <h2 className="text-txt-900 text-center text-[20px] font-[600]">
              جدیدترین تورهای <span className="text-brand-primary">بومیرو</span>
            </h2>
            <p className="text-txt-500 text-[14px]">سفر رؤیایی خود را برنامه‌ریزی کنید!</p>
          </div>
          {tours?.length > 1 && (
            <div className="flex w-full items-center justify-end">
              <div className="embla-arrow-buttons-v1">
                <CarouselButtons
                  onPrev={onPrevButtonClick}
                  onNext={onNextButtonClick}
                  prevDisabled={prevBtnDisabled}
                  nextDisabled={nextBtnDisabled}
                  className="!border !border-[#E0E6F2]"
                />
              </div>
            </div>
          )}
        </section>

        {/* SLIDER  */}
        <section className="embla-arrow-buttons-v1 newest-tours-slider flex-center mt-[16px] flex-col gap-[24px] lg:mt-[30px]">
          <div className="embla flex-start gap-[24px]" dir="rtl">
            <div className="embla__viewport" ref={emblaRef}>
              <div className="embla__container pb-[10px]">
                {tours?.map((item, index) => {
                  const lastItem = index === 7;
                  if (!lastItem)
                    return (
                      <div key={index} className="embla__slide">
                        <TourCard tourDetail={item} />
                      </div>
                    );
                  else
                    return (
                      <div className="embla__slide relative rounded-[16px]" key={index}>
                        {/* پس‌زمینه عکس */}

                        <Image
                          alt="accommodation image"
                          src={"/assets/img/sample/sample-img2.png"}
                          fill
                          sizes="100%"
                          className="absolute inset-0 h-full w-full rounded-[16px] object-cover"
                        />

                        {/* شیشه‌ای بالای تصویر */}
                        <div className="group pointer-events-auto relative z-10 flex h-[450px] w-full min-w-[293px] cursor-pointer items-center justify-center rounded-[16px] border border-[#D3DBE0] bg-white/30 shadow-[0px_4px_4px_0px_rgba(0,0,0,0.08)] backdrop-blur-md select-none">
                          <div className="flex-center relative h-[256px] w-full overflow-hidden rounded-[16px]">
                            <button
                              type="button"
                              className="flex-center bg-brand-primary absolute top-30 h-[48px] w-[80%] cursor-pointer rounded-[32px] p-[20px] text-[16px] font-bold text-white transition-all duration-300 ease-in-out hover:scale-95 hover:shadow-xl"
                            >
                              مشاهده بیشتر
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                })}
              </div>
            </div>
          </div>
          <div className="hidden w-full lg:block">
            <div className="embla__buttons">
              <button
                className="embla__button embla__button--prev !border !border-[#E0E6F2]"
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
                className="embla__button embla__button--next !border !border-[#E0E6F2]"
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
        </section>
      </section>
      <RoyalLineDivider className="mb-0 lg:hidden" />
    </>
  );
}

export default NewestTours;
