'use client';

import useEmblaCarousel from 'embla-carousel-react';
import { useCallback, useEffect, useState } from 'react';
import Icon from '@/components/ui/icon';
import { ArrowLeftIcon, ArrowRightIcon, BadgePercent } from '@/icons';
import { TourCard } from '@/components/ui/card';

export default function SpecialOffers({ specialTours }) {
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
    <section className="w-full pt-6">
      <div className="flex-between pb-[22px]">
        <div className="flex-center gap-4">
          <Icon name={BadgePercent} />
          <h1 className="text-txt-300 text-[20px] font-bold">پیشنهادات ویژه</h1>
        </div>
        <div className="embla-arrow-buttons-v1">
          <div className="embla__buttons">
            <button
              className="embla__button embla__button--prev"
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
              className="embla__button embla__button--next"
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
      <div className="embla-arrow-buttons-v1 special-offers-slider">
        <div className="embla flex-center" dir="rtl">
          <div className="embla__viewport" ref={emblaRef}>
            <div className="embla__container pb-7">
              {specialTours?.map(tour => (
                <div key={tour.id} className="embla__slide">
                  <TourCard tourDetail={tour} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
