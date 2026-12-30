'use client';
import { ZonesCard } from '@/components/ui/card';
import { RoyalLineDivider } from '@/components/ui/divider';
import Icon from '@/components/ui/icon';
import { GpsIcon, IconButton, LocationIcon, RoyalSeperator } from '@/icons';




import Autoplay from 'embla-carousel-autoplay';
import useEmblaCarousel from 'embla-carousel-react';
import { useCallback, useEffect, useState } from 'react';

function Zones() {
  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: false,
      align: 'start',
      direction: 'rtl',
    },
    [Autoplay({ playOnInit: true, delay: 5000 })],
  );
  const [prevBtnDisabled, setPrevBtnDisabled] = useState(true);
  const [nextBtnDisabled, setNextBtnDisabled] = useState(true);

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
    setPrevBtnDisabled(!emblaApi.canScrollPrev());
    setNextBtnDisabled(!emblaApi.canScrollNext());
  }, []);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect(emblaApi);
    emblaApi.on('reInit', onSelect).on('select', onSelect);
  }, [emblaApi, onSelect]);

  const categories = [
    {
      id: 1,
      src: "/assets/img/zones/desert.png",
      title: 'کویری',
    },
    {
      id: [2, 4],
      src: "/assets/img/zones/nature.png",
      title: 'جنگلی و ساحلی',
    },
    {
      id: 3,
      src: "/assets/img/zones/residence.png",
      title: 'بومگردی',
    },
    {
      id: 5,
      src: "/assets/img/zones/mountain.png",
      title: 'کوهستانی',
    },
  ];
  return (
    <>
      <section className="flex-center w-full">
        <div className="grid grid-cols-2 gap-[21px] sm:w-[70%] lg:w-full lg:grid-cols-4">
          {categories.map((zone, index) => (
            <ZonesCard zone={zone.title} key={index} src={zone.src} id={zone.id} />
          ))}
        </div>
      </section>
      {/* <RoyalLineDivider className="sm:hidden" />
      <div className="zones-slider bg-back-50 relative flex h-full w-full flex-col items-center justify-center rounded-[0px_0px_12px_12px] px-[24px] py-[16px] sm:hidden">
        <div className="flex-between w-full">
          <div className="flex-start gap-[4px]">
            <Icon name={GpsIcon} className="icon-20 icon-primary" />
            <p className="text-brand-primary text-right text-[16px] font-[600]">مناطق</p>
          </div>
          <div className="flex-center gap-[8px] self-end">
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
        <div className="embla flex-center w-full !max-w-full" dir="rtl">
          <div className="embla__viewport !block w-full" ref={emblaRef}>
            <div className="embla__container w-full">
              {categories?.map((zone, index) => (
                <div className="embla__slide h-full w-full !rounded-none !pl-0" key={index}>
                  <ZonesCard zone={zone.title} key={index} src={zone.src} id={zone.id} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <RoyalLineDivider className=" mb-0 lg:hidden"/> */}
    </>
  );
}

export default Zones;
