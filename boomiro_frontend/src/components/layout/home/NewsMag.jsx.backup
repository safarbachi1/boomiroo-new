'use client';
import { AccommodationCard, BlogCard } from '@/components/ui/card';
import Icon from '@/components/ui/icon';
import { ArrowLeftIcon, ArrowRightIcon } from '@/icons';
import Autoplay from 'embla-carousel-autoplay';
import useEmblaCarousel from 'embla-carousel-react';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';

function NewsMag({ posts }) {
  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: false,
      direction: 'rtl',
    },
    [Autoplay({ playOnInit: true, delay: 5000, stopOnInteraction: true })],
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

  // DONT RENDER IF NO POSTS
  if (!posts?.length) return;

  return (
    <section className="flex-center mt-[32px] w-full flex-col gap-[16px] px-[24px] lg:px-0">
      {/* <section className="flex w-[50%] items-center justify-around gap-[10px] sm:w-full"> */}
      <section className="flex w-full items-center justify-start gap-[10px] lg:grid-cols-3">
        <div className="justity-start flex w-full items-center gap-[4px] lg:col-span-2">
          <h2 className="text-txt-900 text-right text-[24px] font-[600] text-nowrap lg:text-[32px] lg:font-[700]">
            مجله خبری <span className="text-brand-primary">بومیرو</span>
          </h2>
          <div className="grid w-full grid-cols-1 items-center justify-center">
            <div className="royal-line hidden w-full lg:block" />
          </div>
        </div>
        <div className="embla-arrow-buttons-v1 hidden flex-end lg:flex">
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
      </section>
      <section className="embla-arrow-buttons-v1 news-magazine-slider flex-center mt-[16px] flex-col gap-[24px] lg:mt-[30px]">
        <div className="embla flex-start gap-[24px]" dir="rtl">
          <div className="embla__viewport" ref={emblaRef}>
            <div className="embla__container pb-[10px]">
              {posts.map((item, index) => {
                const lastItem = index === 7;
                if (!lastItem)
                  return (
                    <div key={index} className="embla__slide">
                      <BlogCard
                        title={item?.title}
                        description={item?.sub_title}
                        user={item?.user?.name}
                        alt={item?.photo_alt_text}
                        image={item?.cover_photo_url}
                        to={`/blog/${item?.slug}`}
                      />
                    </div>
                  );
                else
                  return (
                    <div className="embla__slide relative rounded-[16px]" key={index}>
                      <Image
                        alt="accommodation image"
                        src={'/assets/img/sample/sample-news.png'}
                        fill
                        sizes="100%"
                        className="absolute inset-0 h-full w-full rounded-[16px] object-cover"
                      />
                      <div className="flex-center bg-white-30 pointer-events-auto relative h-[295px] w-[242px] cursor-pointer rounded-[16px] backdrop-blur-md select-none lg:h-[317px] lg:w-[293px]">
                        <Link
                          href="/blog"
                          className="flex-center bg-brand-primary absolute top-35 h-[48px] w-[80%] cursor-pointer rounded-[32px] p-[20px] text-[16px] font-bold text-white transition-all duration-300 ease-in-out hover:scale-95 hover:shadow-xl"
                        >
                          مشاهده بیشتر
                        </Link>
                      </div>
                    </div>
                  );
              })}
            </div>
          </div>
        </div>
        <div className="embla__buttons flex lg:!hidden">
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
      </section>
    </section>
  );
}

export default NewsMag;
