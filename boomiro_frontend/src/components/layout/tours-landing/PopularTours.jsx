'use client';

import useEmblaCarousel from 'embla-carousel-react';
import { useCallback, useEffect, useState } from 'react';
import Icon from '@/components/ui/icon';
import { ArrowLeftIcon, ArrowRightIcon } from '@/icons';
import PopularToursCard from '../../ui/card/PopularToursCard';
import { CarouselButtons } from '@/components/ui/button';

const layoutPattern = [
  'col-span-1 row-span-2',
  'col-span-1 row-span-2',
  'col-span-1 row-span-1',
  'col-span-1 row-span-1',
];

export default function PopularTours({ popularTours }) {
  // mobile carousel
  const [mobileEmblaRef, mobileEmblaApi] = useEmblaCarousel({
    loop: false,
    direction: 'rtl',
    align: 'start',
  });
  const [mobilePrevDisabled, setMobilePrevDisabled] = useState(true);
  const [mobileNextDisabled, setMobileNextDisabled] = useState(true);

  const onMobilePrevClick = useCallback(() => mobileEmblaApi?.scrollPrev(), [mobileEmblaApi]);
  const onMobileNextClick = useCallback(() => mobileEmblaApi?.scrollNext(), [mobileEmblaApi]);

  const onMobileSelect = useCallback(api => {
    setMobilePrevDisabled(!api.canScrollPrev());
    setMobileNextDisabled(!api.canScrollNext());
  }, []);

  useEffect(() => {
    if (!mobileEmblaApi) return;
    onMobileSelect(mobileEmblaApi);
    mobileEmblaApi.on('reInit', onMobileSelect).on('select', onMobileSelect);
  }, [mobileEmblaApi, onMobileSelect]);

  // desktop carousel
  const [desktopEmblaRef, desktopEmblaApi] = useEmblaCarousel({
    loop: false,
    direction: 'rtl',
  });
  const [desktopPrevDisabled, setDesktopPrevDisabled] = useState(true);
  const [desktopNextDisabled, setDesktopNextDisabled] = useState(true);

  const onDesktopPrevClick = useCallback(() => desktopEmblaApi?.scrollPrev(), [desktopEmblaApi]);
  const onDesktopNextClick = useCallback(() => desktopEmblaApi?.scrollNext(), [desktopEmblaApi]);

  const onDesktopSelect = useCallback(api => {
    setDesktopPrevDisabled(!api.canScrollPrev());
    setDesktopNextDisabled(!api.canScrollNext());
  }, []);

  useEffect(() => {
    if (!desktopEmblaApi) return;
    onDesktopSelect(desktopEmblaApi);
    desktopEmblaApi.on('reInit', onDesktopSelect).on('select', onDesktopSelect);
  }, [desktopEmblaApi, onDesktopSelect]);

  //   chunk tours
  function chunkArray(array, size) {
    const chunks = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  }

  const tourChunks = chunkArray(popularTours, 4);

  return (
    <section className="w-full pt-[30px]">
      <div className="flex-between pb-[22px]">
        <h1 className="text-txt-300 text-[20px] font-bold">پر‌طرفدار‌ترین تور‌ها</h1>
        <div className="embla-arrow-buttons-v1 lg:hidden">
          <CarouselButtons
            onPrev={onMobilePrevClick}
            onNext={onMobileNextClick}
            prevDisabled={mobilePrevDisabled}
            nextDisabled={mobileNextDisabled}
          />
        </div>
        <div className="embla-arrow-buttons-v1 hidden lg:block">
          <CarouselButtons
            onPrev={onDesktopPrevClick}
            onNext={onDesktopNextClick}
            prevDisabled={desktopPrevDisabled}
            nextDisabled={desktopNextDisabled}
          />
        </div>
      </div>
      <div className="popular-tours-slider lg:hidden">
        <div className="embla" dir="rtl">
          <div className="embla__viewport" ref={mobileEmblaRef}>
            <div className="embla__container h-[391px]">
              {popularTours.map((tour, tourIndex) => (
                <div className="embla__slide" key={`tour-mobile-${tourIndex}`}>
                  <PopularToursCard tourDetail={tour} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="popular-tours-slider hidden lg:block">
        <div className="embla" dir="rtl">
          <div className="embla__viewport" ref={desktopEmblaRef}>
            <div className="embla__container">
              {tourChunks.map((chunks, chunkIndex) => {
                return (
                  <div className="embla__slide" key={`chunk-${chunkIndex}`}>
                    <div className="relative grid h-full grid-cols-3 grid-rows-2 gap-[15px]">
                      {chunks.map((tour, tourIndex) => {
                        return (
                          <div key={tour.city_name} className={layoutPattern[tourIndex]}>
                            <PopularToursCard tourDetail={tour} />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
