'use client';

import { AccommodationCard, TourCard } from '@/components/ui/card';
import Icon from '@/components/ui/icon';
import { ArrowLeftIcon, ArrowRightIcon } from '@/icons';
import Autoplay from 'embla-carousel-autoplay';
import useEmblaCarousel from 'embla-carousel-react';
import { useCallback, useEffect, useState } from 'react';

function QuickReserve({ quickReserves }) {
  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: true,
      direction: 'rtl',
    },
    [
      Autoplay({
        playOnInit: true,
        delay: 3000,
        stopOnInteraction: true,
      }),
    ],
  );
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

  if (!quickReserves?.length) return;

  return (
    <section className="flex-center quick-access-texture relative mt-[32px] h-full w-[90%] flex-col px-[24px] lg:w-full lg:p-[50px]">
      {/* TITLE  */}
      <section className="flex-center flex-col">
        {/* DESKTOP  */}
        <h2 className="text-txt-900 hidden text-center text-[24px] font-[600] lg:block lg:text-[32px] lg:font-[700]">
          <span className="text-brand-primary">رزرو فوری </span>
          اقامتگاه های سراسر کشور
        </h2>

        {/* MOBILE  */}
        <h2 className="text-brand-primary block text-center text-[24px] font-[600] lg:hidden lg:text-[32px] lg:font-[700]">
          رزرو فوری
        </h2>
        <p className="text-txt-900 block text-center text-[24px] font-[600] lg:hidden lg:text-[32px] lg:font-[700]">
          اقامتگاه های سراسر کشور
        </p>

        {/* DESKTOP  */}
        <p className="text-txt-500 text-center text-[16px] lg:text-[18px]">
          رزرو فوری بدون نیاز به تایید میزبان
        </p>
      </section>

      {/* SLIDER  */}
      <section className="quick-access-slider flex-center mt-[16px] flex-col gap-[24px] lg:mt-[30px]">
        <div className="embla flex-center gap-[24px]" dir="rtl">
          <div className="embla__viewport" ref={emblaRef}>
            <div className="embla__container pb-[10px]">
              {quickReserves.map((item, index) => (
                <div key={index} className="embla__slide">
                  <AccommodationCard accommodation={item} className="w-[293px]" />
                </div>
              ))}
            </div>
            <div className="mb-[15px] flex items-center justify-center gap-[10px] lg:hidden">
              <button
                className="flex-center h-[40px] w-[40px] cursor-pointer rounded-[8px] border-[0.5px] border-[#E0E6F2] bg-[#CD9981] p-[8px]"
                onClick={onPrevButtonClick}
                disabled={prevBtnDisabled}
              >
                <Icon
                  name={ArrowRightIcon}
                  className={`${prevBtnDisabled ? 'icon-disabled' : 'icon-white'}`}
                />
              </button>
              <button
                className="flex-center h-[40px] w-[40px] cursor-pointer rounded-[8px] border-[0.5px] border-[#E0E6F2] bg-[#CD9981] p-[8px]"
                onClick={onNextButtonClick}
                disabled={nextBtnDisabled}
              >
                <Icon
                  name={ArrowLeftIcon}
                  className={`${nextBtnDisabled ? 'icon-disabled' : 'icon-white'}`}
                />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* BUTTONS  */}
      <button
        className="absolute top-auto right-0 bottom-auto hidden h-[40px] w-[40px] cursor-pointer items-center justify-center rounded-[8px] border-[0.5px] border-[#E0E6F2] bg-[#CD9981] p-[8px] lg:flex"
        onClick={onPrevButtonClick}
        disabled={prevBtnDisabled}
      >
        <Icon
          name={ArrowRightIcon}
          className={`${prevBtnDisabled ? 'icon-disabled' : 'icon-white'}`}
        />
      </button>
      <button
        className="absolute top-auto bottom-auto left-0 hidden h-[40px] w-[40px] cursor-pointer items-center justify-center rounded-[8px] border-[0.5px] border-[#E0E6F2] bg-[#CD9981] p-[8px] lg:flex"
        onClick={onNextButtonClick}
        disabled={nextBtnDisabled}
      >
        <Icon
          name={ArrowLeftIcon}
          className={`${nextBtnDisabled ? 'icon-disabled' : 'icon-white'}`}
        />
      </button>
    </section>
  );
}

export default QuickReserve;
