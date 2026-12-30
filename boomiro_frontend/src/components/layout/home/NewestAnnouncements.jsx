'use client';
import Icon from '@/components/ui/icon';
import { CardIcon, IconButton } from '@/icons';
import useEmblaCarousel from 'embla-carousel-react';
import { AnnouncementsCard } from '@/components/ui/card';
import { useCallback, useEffect, useState } from 'react';
import AutoScroll from 'embla-carousel-auto-scroll';

function NewestAnnouncements({ announcements }) {
  const [prevBtnDisabled, setPrevBtnDisabled] = useState(true);
  const [nextBtnDisabled, setNextBtnDisabled] = useState(true);
  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: true,
      direction: 'rtl',
    },
    [
      AutoScroll({
        speed: 1, // lower = slower, try 1–5
        stopOnInteraction: false,
        stopOnMouseEnter: true,
      }),
    ],
  );

  const onPrevButtonClick = useCallback(() => {
    if (!emblaApi) return;
    const autoScroll = emblaApi.plugins()?.autoScroll;
    if (autoScroll) {
      autoScroll.stop();
      setTimeout(() => {
        autoScroll.play();
      }, 2000);
    }
    emblaApi.scrollPrev();
  }, [emblaApi]);

  const onNextButtonClick = useCallback(() => {
    if (!emblaApi) return;
    const autoScroll = emblaApi.plugins()?.autoScroll;
    if (autoScroll) {
      autoScroll.stop();
      setTimeout(() => {
        autoScroll.play();
      }, 2000);
    }
    emblaApi.scrollNext();
  }, [emblaApi]);

  const onSelect = useCallback(emblaApi => {
    if (!emblaApi) return;
    setPrevBtnDisabled(!emblaApi.canScrollPrev());
    setNextBtnDisabled(!emblaApi.canScrollNext());
  }, []);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect(emblaApi);
    emblaApi.on('reInit', onSelect).on('select', onSelect);
  }, [emblaApi, onSelect]);

  return (
    <section className="mt-2 mb-[32px] lg:shadow-[0_4px_50px_0_rgba(0,0,0,0.04)] lg:bg-white flex h-auto w-full flex-col items-center justify-center gap-[14px] rounded-[8px] px-[10px] py-[18.5px] lg:mt-[5px] lg:h-[106px] lg:flex-row lg:px-0">
      {/* This container includes title and buttons for mobile, and just the title for desktop */}
      <div className="flex w-full items-center justify-between lg:w-auto lg:justify-start">
        <div className="flex-start w-full lg:z-[2] lg:h-[70px] lg:w-[258px] lg:flex-center lg:gap-[8px] lg:rounded-[8px] lg:bg-brand-secondary lg:px-[16px] lg:py-[24px]">
          <Icon
            name={CardIcon}
            className="icon-txt-900 icon-24 lg:text-[#000]"
          />
          <p className="text-txt-900 text-nowrap text-center text-[16px] font-[600] lg:text-[24px] lg:text-[#000]">
            جدیدترین اطلاعیه ها
          </p>
        </div>
        {/* Buttons are only visible on mobile */}
        <div className="flex items-center justify-center gap-[8px] lg:hidden">
          <button
            className="flex-center h-[24px] w-[24px] cursor-pointer rounded-full text-[12px] text-white"
            disabled={prevBtnDisabled}
            onClick={onPrevButtonClick}
          >
            <Icon name={IconButton} />
          </button>
          <button
            className="flex-center h-[24px] w-[24px] cursor-pointer rounded-full text-[12px] text-white"
            disabled={nextBtnDisabled}
            onClick={onNextButtonClick}
          >
            <Icon name={IconButton} className="rotate-180" />
          </button>
        </div>
      </div>

      {/* Carousel Section */}
      <section className="announcements-slider w-full">
        <div className="embla !max-w-screen lg:max-w-full" dir="rtl">
          <div className="embla__viewport" ref={emblaRef}>
            <div className="embla__container">
              {announcements?.length
                ? announcements.map((item, index) => (
                    <div className="embla__slide" key={index}>
                      <AnnouncementsCard announcement={item} id={index} />
                    </div>
                  ))
                : null}
            </div>
          </div>
        </div>
      </section>
    </section>
  );
}

export default NewestAnnouncements;
