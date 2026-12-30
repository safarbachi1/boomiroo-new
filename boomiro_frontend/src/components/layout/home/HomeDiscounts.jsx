'use client';

import { AccommodationCard, TourCard } from '@/components/ui/card';
import Icon from '@/components/ui/icon';
import { ArrowLeftIcon, ArrowRightIcon } from '@/icons';
import useEmblaCarousel from 'embla-carousel-react';
import { useCallback, useEffect, useState } from 'react';
import Autoplay from 'embla-carousel-autoplay';
import { cn } from '@/lib/utils';
function HomeDiscounts({ discounts, title, className }) {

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

  if (!discounts?.length) return null;

  return (
    <section
      className={cn(
        'flex-center home-texture bg-secondary-tint-300 mt-[55px] h-full w-full flex-col gap-[15px] px-[15px] lg:flex-row',
        className,
      )}
    >
      <section className="flex-center w-[20%] flex-col gap-[24px]">
        <h2 className="mt-[23px] text-center text-[20px] font-[800] text-nowrap lg:mt-[0px] lg:max-w-[200px] lg:text-[32px] lg:font-[700] lg:text-wrap">
          {title}
        </h2>
        <div className="embla-arrow-buttons-v2 hidden lg:flex">
          <div className="embla__buttons">
            <button
              className="embla__button embla__button--prev"
              onClick={onPrevButtonClick}
              disabled={prevBtnDisabled}
            >
              <Icon name={ArrowRightIcon} className="icon-white" />
            </button>
            <button
              className="embla__button embla__button--next"
              onClick={onNextButtonClick}
              disabled={nextBtnDisabled}
            >
              <Icon name={ArrowLeftIcon} className="icon-white" />
            </button>
          </div>
        </div>
      </section>
      <section className="accommodation-offers-slider flex-center mt-[16px] flex-col gap-[24px] lg:mt-[30px]">
        <div className="embla flex-center gap-[24px]" dir="rtl">
          <div className="embla__viewport" ref={emblaRef}>
            <div className="embla__container pb-[10px]">
              {discounts?.map((item, index) => (
                <div key={index} className="embla__slide">
                  <AccommodationCard className="w-[293px]" accommodation={item} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      <div className="embla-arrow-buttons-v2 -mb-5 flex lg:hidden">
        <div className="embla__buttons !gap-[5px]">
          <button
            className="embla__button embla__button--prev"
            onClick={onPrevButtonClick}
            disabled={prevBtnDisabled}
          >
            <Icon name={ArrowRightIcon} className="icon-white" />
          </button>
          <button
            className="embla__button embla__button--next"
            onClick={onNextButtonClick}
            disabled={nextBtnDisabled}
          >
            <Icon name={ArrowLeftIcon} className="icon-white" />
          </button>
        </div>
      </div>
    </section>
  );
}

export default HomeDiscounts;
