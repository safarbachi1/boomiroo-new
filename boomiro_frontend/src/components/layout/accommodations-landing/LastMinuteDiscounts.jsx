'use client';

import { Button } from '@/components/ui/button';
import { DiscountCard } from '@/components/ui/card';
import { FlipDate } from '@/components/ui/fliper';
import Icon from '@/components/ui/icon';
import { ArrowLeftIcon, ArrowRightIcon, DotIcon, PercentageCircularYellowIcon } from '@/icons';
import useEmblaCarousel from 'embla-carousel-react';
import { useCallback, useEffect, useState } from 'react';

function LastMinuteDiscounts({ discounts }) {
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

  if (!discounts.discounts?.length) {
    return null;
  }
  return (
    <div className="flex w-[80%] flex-col items-start justify-center gap-[24px]">
      <div className="flex-center gap-[6px]">
        <Icon name={PercentageCircularYellowIcon} />
        <h2 className="text-txt-900 text-[14px] font-[600]">تخفیفات لحظه آخری</h2>
      </div>
      {/* <div className="bg-brand-primary accommodations-texture flex-center h-[190px] w-full rounded-[8px]">
        <DiscountCard discounts={discounts} />
      </div> */}
      <section className="bg-brand-primary accommodations-texture flex-center last-minute-discounts-slider relative h-full w-[90%] self-center rounded-[8px] sm:h-[190px]">
        <div className="embla flex-center gap-[24px]" dir="rtl">
          <div className="embla__viewport" ref={emblaRef}>
            <div className="embla__container">
              {discounts?.discounts?.map((item, index) => {
                const targetDate = new Date();
                targetDate.setHours(targetDate.getHours() + item?.hours_left);
                return (
                  <div key={index} className="embla__slide">
                    <div className="flex h-full w-[70%] flex-col justify-center gap-[14px] sm:hidden">
                      <div className="flex w-full flex-col items-center justify-center">
                        <h2 className="text-one-line overflow-hidden text-right text-[12px] font-[500] text-nowrap overflow-ellipsis text-white sm:text-[10px] lg:text-[12px] lg:font-[600]">
                          {item?.accommodation?.name}
                        </h2>
                        <FlipDate targetDate={targetDate} idPrefix={`flip-${item?.id * 10}`} />
                      </div>
                    </div>
                    <DiscountCard discount={item} />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <div className="embla-arrow-buttons-v2">
          <div className="embla__buttons">
            <button
              className="embla__button embla__button--prev absolute top-[50%] right-3 sm:top-auto"
              onClick={onPrevButtonClick}
              disabled={prevBtnDisabled}
            >
              <Icon name={ArrowRightIcon} className="icon-white" />
            </button>
            <button
              className="embla__button embla__button--next absolute top-[50%] left-3 sm:top-auto"
              onClick={onNextButtonClick}
              disabled={nextBtnDisabled}
            >
              <Icon name={ArrowLeftIcon} className="icon-white" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default LastMinuteDiscounts;
