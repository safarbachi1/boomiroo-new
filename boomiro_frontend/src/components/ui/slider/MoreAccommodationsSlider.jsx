'use client';
import { cn } from '@/lib/utils';
import useEmblaCarousel from 'embla-carousel-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

import { AccommodationCard } from '@/components/ui/card';
import Icon from '@/components/ui/icon';
import { ArrowLeftIcon, ArrowRightIcon, StarIcon } from '@/icons';
import Autoplay from 'embla-carousel-autoplay';
import { Fragment, useCallback, useEffect, useState } from 'react';
import { LikedFillIcon, LikeIcon } from '@/icons';
import { Avatar, AvatarFallback, AvatarImage } from '../shadcn/avatar';

function MoreAccommodationsSlider({ className, title, accommodations }) {
  const router = useRouter();
  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: false,
      direction: 'rtl',
    },
    [Autoplay({ playOnInit: true, delay: 5000, stopOnInteraction: true })],
  );
  const [prevBtnDisabled, setPrevBtnDisabled] = useState(true);
  const [nextBtnDisabled, setNextBtnDisabled] = useState(true);
  const [isLiked, setIsLiked] = useState(false);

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

  if (!accommodations?.length) return;

  return (
    <section
      id="more-accommodations-slider"
      className="flex-center !z-0 mt-[32px] w-full flex-col gap-[16px]"
    >
      <section className="flex-center !z-0 w-full gap-[10px] self-start">
        <h2 className="text-txt-900 text-right text-[16px] font-[600] text-nowrap lg:text-[32px] lg:font-[700]">
          سایر اقامتگاه های <span className="text-brand-primary">{title}</span>
        </h2>
        <div className="royal-line w-[65%] sm:w-[75%] lg:w-[68%]" />
        <div className="embla-arrow-buttons-v1 hidden lg:inline">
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
      </section>
      <section className="embla-arrow-buttons-v1 news-magazine-slider flex-center !z-0 mt-[10px] flex-col gap-[24px]">
        <div className="embla flex-start !z-0 gap-[24px]" dir="rtl">
          <div className="embla__viewport !z-0" ref={emblaRef}>
            <div className="embla__container !z-0 pb-[10px]">
              {accommodations.map((item, index) => {
                const lastItem = accommodations?.length - 1 == index;

                return (
                  <Fragment key={index}>
                    <div className="embla__slide !z-0">
                      <div
                        className="relative !z-0 flex h-[295px] w-[242px] cursor-pointer flex-col items-center rounded-[16px] select-none lg:h-[317px] lg:w-[293px]"
                        onClick={() => router.push(`/accommodations/${item?.id}`)}
                      >
                        <button
                          className="flex-center bg-primary-tint-50 absolute top-3 right-3 !z-0 h-[24px] w-[24px] cursor-pointer rounded-full p-[4px] opacity-[0.8]"
                          onClick={e => {
                            e.stopPropagation();
                            setIsLiked(prevState => !prevState);
                          }}
                        >
                          <Icon name={isLiked ? LikedFillIcon : LikeIcon} />
                        </button>
                        <div className="flex-center relative !z-0 h-full w-full">
                          <Image
                            src={item?.main_image || ''}
                            alt="accommodation image"
                            fill
                            sizes="100%"
                            className="!z-0 h-full w-full rounded-[16px] object-cover"
                          />
                        </div>
                        <div className="z-1 mt-[-47%] flex h-[140px] w-full flex-col items-center justify-start gap-[7px] rounded-[16px] bg-white px-[10px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.16)]">
                          <h2 className="text-txt-900 text-one-line mt-[16px] w-full overflow-hidden text-right text-[14px] text-nowrap overflow-ellipsis lg:text-[16px] lg:font-[600]">
                            {item?.name}
                          </h2>
                          <p className="text-txt-500 text-one-line w-full overflow-hidden text-right text-[12px] font-[400] text-nowrap overflow-ellipsis lg:text-[14px]">
                            {item?.description}
                          </p>
                          <div className="flex-between mt-[13px] w-full self-center">
                            <div className="flex-start gap-[4px]">
                              {/* <Avatar className="flex-center !h-[26px] !w-[26px]">
                                <AvatarImage src="" />
                                <AvatarFallback>
                                  <Image
                                    src={AvatarDefault}
                                    width={35}
                                    height={35}
                                    className="h-full w-full object-cover"
                                    alt="avatar"
                                  />
                                </AvatarFallback>
                              </Avatar> */}

                              <div className="flex flex-col items-start justify-start gap-[5px]">
                                <span className="flex-center gap-[4px]">
                                  <Icon name={StarIcon} />
                                  <p className="text-txt-900 text-right text-[12px]">{item.rate}</p>
                                </span>
                                <p className="text-txt-900 text-right text-[12px]">
                                  {item.address}
                                </p>
                                <p className="text-txt-900 text-right text-[12px]">
                                  {Number(item.price).toLocaleString('fa-IR')} تومان
                                </p>
                              </div>
                            </div>
                            <button className="flex-center text-brand-secondary bg-brand-secondary cursor-pointer rounded-full p-[2px] text-center text-[12px]">
                              <Icon name={ArrowLeftIcon} className="icon-white icon-15-24" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                    {lastItem && (
                      <div className="embla__slide relative rounded-[16px]">
                        <Image
                          alt="accommodation image"
                          src={'/assets/img/sample/sample-img3.png'}
                          fill
                          sizes="100%"
                          className="absolute inset-0 h-full w-full rounded-[16px] object-cover"
                        />
                        <div className="flex-center bg-white-30 pointer-events-auto relative h-[295px] w-[242px] cursor-pointer rounded-[16px] backdrop-blur-md select-none lg:h-[317px] lg:w-[293px]">
                          <button
                            onClick={() => router.push(`/accommodations?text=${encodeURIComponent(title)}`)}
                            type="button"
                            className="flex-center bg-brand-primary absolute top-35 h-[48px] w-[80%] cursor-pointer rounded-[32px] p-[20px] text-[16px] font-bold text-white transition-all duration-300 ease-in-out hover:scale-95 hover:shadow-xl"
                          >
                            مشاهده بیشتر
                          </button>
                        </div>
                      </div>
                    )}
                  </Fragment>
                );
              })}
            </div>
          </div>
        </div>
        <div className="embla__buttons inline lg:!hidden">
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
      </section>
    </section>
  );
}

export default MoreAccommodationsSlider;
