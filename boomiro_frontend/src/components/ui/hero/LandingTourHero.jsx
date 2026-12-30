'use client';

import { useCallback, useEffect, useState, useTransition } from 'react';
import Image from 'next/image';
import { FloatingSelect } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/shadcn/tabs';
import Icon from '@/components/ui/icon';
import { AirPlaneIcon, BusIcon } from '@/icons';
import { Button, CarouselButtons } from '@/components/ui/button';

import Link from 'next/link';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { TourBannerSkeleton } from '../loading/skeleton';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';

export default function LandingTourHero({ tripTypes, domesticBanner, internationalBanner }) {
  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: false,
      align: 'start',
      direction: 'rtl',
    },
    [Autoplay({ playOnInit: true, delay: 10000 })],
  );
  const [activeTour, setActiveTour] = useState('domestic');
  const [origins, setOrigins] = useState([]);
  const [destinations, setDestinations] = useState([]);

  const [selectedOrigin, setSelectedOrigin] = useState('');
  const [selectedDestination, setSelectedDestination] = useState('');

  const [banner, setBanner] = useState(domesticBanner);
  const [isPending, startTransition] = useTransition();

  const [prevDisabled, setPrevDisable] = useState(true);
  const [nextDisabled, setNextDisabled] = useState(true);

  const isMobile = useMediaQuery('only screen and (max-width: 764px)');

  useEffect(() => {
    const activeTripType = tripTypes?.find(type => type.type === activeTour);
    if (activeTripType) {
      setOrigins(activeTripType.originData || []);
      setDestinations(activeTripType.destinationData || []);
    } else {
      setOrigins([]);
      setDestinations([]);
    }
    setSelectedOrigin('');
    setSelectedDestination('');
  }, [activeTour, tripTypes]);

  const prepareSelectOptions = (mappedOptions, emptyLabel) => {
    if (mappedOptions.length === 0) {
      return [{ value: 'not-found', label: emptyLabel, disabled: true }];
    }
    return mappedOptions;
  };
  const onPrevClick = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const onNextClick = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  const onBannerSelect = useCallback(api => {
    setPrevDisable(!api.canScrollPrev());
    setNextDisabled(!api.canScrollNext());
  }, []);

  useEffect(() => {
    if (!emblaApi) return;
    onBannerSelect(emblaApi);
    emblaApi.on('reInit', onBannerSelect).on('select', onBannerSelect);
  }, [emblaApi, onBannerSelect]);

  const originsMappedOptions = origins.map(item => ({
    value: item.id,
    label: item.name,
  }));

  const destinationsMappedOptions = destinations.map(item => ({
    value: item.id,
    label: item.name,
  }));

  const commonTabClasses =
    'border-b-[2px] bg-transparent p-1 md:text-lg text-txt-500 transition-colors duration-300 ';

  const searchData = {
    trip_type: activeTour,
    origin_city_id: selectedOrigin,
    destination_city_id: selectedDestination,
  };
  const queryParams = new URLSearchParams(searchData).toString();

  const searchHref = `/tours/search?${queryParams}`;

  const isSearchDisabled = !selectedOrigin || !selectedDestination;

  useEffect(() => {
    setBanner(activeTour == 'domestic' ? domesticBanner : internationalBanner);
  }, [activeTour]);

  return (
    <section className="relative flex w-full flex-col items-center justify-center">
      {isPending ? (
        <TourBannerSkeleton />
      ) : (
        <div className="tours-landing-hero-slider flex-center relative h-full w-full">
          <div className="embla flex-center w-full !max-w-full" dir="rtl">
            <div className="embla__viewport !block w-full" ref={emblaRef}>
              <div className="embla__container w-full">
                {banner?.length ? (
                  banner?.map((item, index) => (
                    <div className="embla__slide h-full w-full !rounded-none !pl-0" key={index}>
                      <div className="relative h-[160px] w-full overflow-hidden md:h-[254px]">
                        <Image
                          src={isMobile ? item.image_mobile : item.image_desktop}
                          alt="Hero background"
                          fill
                          priority
                          onError={() => setBanner("/assets/img/background/bg-loading-tour.png")}
                          className="inset-0 z-0 h-full w-full !rounded-none object-cover"
                        />
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="embla__slide h-full w-full !rounded-none !pl-0">
                    <div className="relative h-[160px] w-full overflow-hidden md:h-[254px]">
                      <Image
                        src={"/assets/img/background/bg-loading-tour.png"}
                        alt="Hero background"
                        fill
                        priority
                        onError={() => setBanner("/assets/img/background/bg-loading-tour.png")}
                        className="inset-0 z-0 h-full w-full !rounded-none object-cover"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          {banner?.length > 1 && (
            <div className="flex-between absolute right-6 -bottom-2 z-10 pb-[22px]">
              <div className="embla-arrow-buttons-v1 hidden lg:block">
                <CarouselButtons
                  onPrev={onPrevClick}
                  onNext={onNextClick}
                  prevDisabled={prevDisabled}
                  nextDisabled={nextDisabled}
                />
              </div>
            </div>
          )}
        </div>
      )}

      <div className="flex-center relative z-[2] mt-[-120px] w-full flex-col gap-[14px] px-3 md:mt-[-110px] md:p-0">
        <div className="w-fit rounded-4xl bg-white px-6 py-3 lg:px-4 lg:py-[10px]">
          <Tabs value={activeTour} onValueChange={setActiveTour} className="w-full">
            <TabsList className="flex h-auto w-full justify-center gap-3 border-0 bg-transparent p-0 shadow-none lg:gap-4">
              <TabsTrigger
                value="domestic"
                className="data-[state=active]:text-brand-primary flex cursor-pointer items-center gap-1 rounded-none border-0 bg-transparent p-0 shadow-none data-[state=active]:bg-transparent data-[state=active]:shadow-none"
              >
                <p
                  className={`${commonTabClasses} ${
                    activeTour === 'domestic'
                      ? 'border-brand-primary !text-brand-primary font-bold'
                      : 'hover:text-brand-primary border-transparent'
                  }`}
                >
                  تورهای داخلی
                </p>
                <Icon
                  name={BusIcon}
                  className={` ${activeTour === 'domestic' ? 'icon-primary' : 'icon-txt-500'} icon-20`}
                />
              </TabsTrigger>
              <TabsTrigger
                value="international"
                className="data-[state=active]:text-brand-primary flex cursor-pointer items-center gap-1 rounded-none border-0 bg-transparent p-0 shadow-none data-[state=active]:bg-transparent data-[state=active]:shadow-none"
              >
                <p
                  className={`${commonTabClasses} ${
                    activeTour === 'international'
                      ? 'border-brand-primary !text-brand-primary font-bold'
                      : 'hover:text-brand-primary border-transparent'
                  }`}
                >
                  تورهای خارجی
                </p>
                <Icon
                  name={AirPlaneIcon}
                  className={`${activeTour === 'international' ? 'icon-primary' : 'icon-txt-500'} icon-15`}
                />
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="w-full space-y-2 rounded-4xl bg-white px-3 py-4 shadow md:flex md:w-fit md:items-center md:gap-4 md:space-y-0 md:px-[38px] md:py-[18px] lg:flex-row">
          <div className="w-full">
            <FloatingSelect
              options={prepareSelectOptions(originsMappedOptions, 'مبداء یافت نشد')}
              value={selectedOrigin}
              onValueChange={setSelectedOrigin}
              label="مبدا"
              placeholder="مبدا"
              triggerClassName="!h-[32px] lg:!h-[40px] md:w-[249px] rounded-4xl focus:ring-none !text-[14px]"
            />
          </div>
          <div className="w-full">
            <FloatingSelect
              options={prepareSelectOptions(destinationsMappedOptions, 'مقصد یافت نشد')}
              value={selectedDestination}
              onValueChange={setSelectedDestination}
              label="مقصد"
              placeholder="مقصد"
              triggerClassName="!h-[32px] lg:!h-[40px] md:w-[249px] rounded-4xl focus:ring-none !text-[14px]"
            />
          </div>
          <div className="flex-center w-full">
            <Link
              href={isSearchDisabled ? '#' : searchHref}
              prefetch={!isSearchDisabled}
              className={isSearchDisabled ? 'pointer-events-none' : ''}
            >
              <Button
                color="primary"
                className="disabled:bg-brand-primary/30 flex !h-[32px] w-full items-center gap-1 rounded-[32px] md:!w-[98px] lg:!h-[40px] lg:!w-[156px]"
                disabled={isSearchDisabled}
                // onClick={fetchItems}
              >
                جستجو
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
