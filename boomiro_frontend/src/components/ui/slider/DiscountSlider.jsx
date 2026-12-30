'use client';

import { useCallback, useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import Icon from '@/components/ui/icon';
import { ArrowLeftIcon, ArrowRightIcon } from '@/icons';

function DiscountSlider({ discountRules }) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: false,
    direction: 'rtl',
    align: 'start',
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

  if (!discountRules?.length) return null;

  return (
    <div className="accommodation-discounts-slider relative pt-2 pb-8">
      {/* Slider */}
      <div className="embla w-full overflow-x-hidden overflow-y-visible max-w-[80vw]" ref={emblaRef}>
        <div className="embla__container flex w-full gap-6">
          {discountRules.map((discount, index) => (
            <div key={discount.id} className="embla__slide w-full min-w-0 flex-[0_0_220px]">
              <div className="group relative cursor-pointer transition-all duration-300">
                {/* Ticket-style discount card */}
                <div className="relative h-24 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg transition-all duration-300 group-hover:border-red-300 group-hover:shadow-xl">
                  {/* Left section - Category */}
                  <div className="absolute top-0 right-0 flex h-full w-16 items-center justify-center bg-gradient-to-b from-red-500 to-red-600">
                    <span className="-rotate-90 transform text-xs font-bold whitespace-nowrap text-white">
                      {discount.title === 'short'
                        ? 'کوتاه مدت'
                        : discount.title === 'long'
                          ? 'بلند مدت'
                          : discount.title}
                    </span>
                  </div>

                  {/* Main content area */}
                  <div className="flex h-full items-center justify-between pr-20 pl-6">
                    {/* Discount info */}
                    <div className="flex flex-col items-start">
                      <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-black text-red-500">
                          {discount.discount_percent}%
                        </span>
                        <span className="text-sm font-medium text-gray-600">تخفیف</span>
                      </div>
                      <span className="mt-1 text-xs text-gray-500">
                        حداقل {discount.min_days} شب
                      </span>
                    </div>

                    {/* Decorative elements */}
                    <div className="flex flex-col items-center gap-1">
                      <div className="h-1 w-1 rounded-full bg-red-400 opacity-60"></div>
                      <div className="h-1 w-1 rounded-full bg-red-300 opacity-40"></div>
                      <div className="h-1 w-1 rounded-full bg-red-400 opacity-60"></div>
                      <div className="h-1 w-1 rounded-full bg-red-300 opacity-40"></div>
                      <div className="h-1 w-1 rounded-full bg-red-400 opacity-60"></div>
                    </div>
                  </div>

                  {/* Perforated edges */}
                  <div className="absolute -top-2 right-15 h-full w-px">
                    {[...Array(22)].map((_, i) => (
                      <div
                        key={i}
                        className="absolute h-1 w-1 rounded-full border border-gray-100 bg-white"
                        style={{
                          top: `${10 + i * 7}%`,
                          left: '-5px',
                        }}
                      />
                    ))}
                  </div>

                  {/* Ticket notches - better positioned */}
                  <div className="absolute top-1/2 left-0 h-8 w-4 -translate-x-2 -translate-y-1/2 transform rounded-r-full border border-gray-200 bg-gray-100"></div>
                  <div className="absolute top-1/2 right-0 h-8 w-4 translate-x-2 -translate-y-1/2 transform rounded-l-full border border-gray-200 bg-gray-100"></div>

                  {/* <div className="absolute top-0 left-3 w-3 h-3 bg-gray-100 transform rotate-45 -translate-y-1"></div>
                  <div className="absolute bottom-0 left-3 w-3 h-3 bg-gray-100 transform rotate-45 translate-y-1"></div>
                  <div className="absolute top-0 right-20 w-3 h-3 bg-gray-100 transform rotate-45 -translate-y-1"></div>
                  <div className="absolute bottom-0 right-20 w-3 h-3 bg-gray-100 transform rotate-45 translate-y-1"></div> */}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default DiscountSlider;
