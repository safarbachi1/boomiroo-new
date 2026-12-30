'use client';

import { AccommodationCard } from '@/components/ui/card';
import Icon from '@/components/ui/icon';
import { ArrowLeftIcon, ArrowRightIcon } from '@/icons';
import useEmblaCarousel from 'embla-carousel-react';
import Image from 'next/image';
import { Fragment, useCallback, useEffect, useState } from 'react';

import { useRouter } from 'next/navigation';
import { RoyalLineDivider } from '@/components/ui/divider';

function Accommodations({ from, accommodations }) {
  const router = useRouter();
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

  if (!accommodations?.length) {
    return;
  }

  return (
    <>
      <section className="flex-center mt-[32px] w-full flex-col gap-[16px] px-[24px] lg:px-0">
        {/* TITLE  */}
        <section className="grid w-full grid-cols-1 place-items-center items-center justify-center">
          <div className="flex w-full items-center justify-between gap-[10px]">
            <div className="flex w-[90%] items-center justify-start gap-[4px] whitespace-nowrap">
              <h2 className="text-txt-900 text-[20px] font-[600]">
                اقامتگاه های <span className="text-brand-primary">{from}</span>
              </h2>
              {/* <div className="royal-line hidden w-[150px] sm:w-[50%] md:w-[55%] lg:block lg:w-[65%]" /> */}
              <div className="royal-line hidden w-full lg:block" />
            </div>
            <div className="embla-arrow-buttons-v1 flex-end">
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
          </div>
        </section>

        {/* SLIDER  */}
        <section className="embla-arrow-buttons-v1 accommodations-slider flex-center mt-[16px] flex-col gap-[24px] lg:mt-[30px]">
          <div className="embla flex-start gap-[24px]" dir="rtl">
            <div className="embla__viewport" ref={emblaRef}>
              <div className="embla__container pb-[10px]">
                {accommodations.map((item, index) => {
                  const lastItem = accommodations?.length - 1 == index;
                  return (
                    <Fragment key={index}>
                      <div className="embla__slide">
                        <AccommodationCard className="w-[293px]" accommodation={item} />
                      </div>
                      {lastItem && (
                        <div className="embla__slide relative rounded-[16px]">
                          <Image
                            alt="accommodation image"
                            src={"/assets/img/sample/sample-img3.png"}
                            fill
                            sizes="100%"
                            className="absolute inset-0 z-0 h-full w-full rounded-[16px] bg-transparent object-cover"
                          />
                          <div
                            className={
                              'group pointer-events-auto z-10 flex h-[391px] w-[293px] cursor-pointer flex-col items-center gap-[11px] rounded-[16px] bg-white/30 p-[12px] shadow-[0px_4px_24px_-4px_rgba(0,0,0,0.16)] backdrop-blur-md select-none'
                            }
                          >
                            <div className="flex-center flex-center relative h-[164px] w-full rounded-[16px]">
                              <button
                                type="button"
                                className="flex-center bg-brand-primary absolute top-42 h-[48px] w-[80%] cursor-pointer rounded-[32px] p-[20px] text-[16px] font-bold text-white transition-all duration-300 ease-in-out hover:scale-95 hover:shadow-xl"
                                onClick={() => router.push('/accommodations')}
                              >
                                مشاهده بیشتر
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </Fragment>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </section>
      <RoyalLineDivider className="mb-0 lg:hidden" />
    </>
  );
}

export default Accommodations;
