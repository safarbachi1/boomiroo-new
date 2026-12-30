'use client';

import useEmblaCarousel from 'embla-carousel-react';
import { useCallback, useEffect, useState } from 'react';
import Icon from '@/components/ui/icon';
import { ArrowLeftIcon, ArrowRightIcon, ListCategory } from '@/icons';
import TourCategoriesCard from '../../ui/card/TourCategoriesCard';
import TourCategoriesFilter from './TourCategoriesFilter';

export default function TourCategories({ tourCategories }) {
  const [activeCategory, setActiveCategory] = useState(tourCategories?.[0].id || null);

  const activeTours =
    tourCategories?.find(category => category.id === activeCategory)?.tours?.data || [];

  // organize data to duo for slider
  const slidesData = activeTours.reduce((acc, current, index) => {
    if (index % 2 === 0) {
      acc.push([current]);
    } else {
      acc[acc.length - 1].push(current);
    }
    return acc;
  }, []);

  const handleCategoryChange = categoryId => {
    setActiveCategory(categoryId);
  };

  // embla slider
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
  }, [activeTours, emblaApi, onSelect]);

  return (
    <section className="w-full">
      <div className="flex-between w-full">
        <div className="flex-center gap-4">
          <Icon name={ListCategory} />
          <h1 className="text-txt-300 text-[20px] font-bold">دسته‌بندی تورها</h1>
        </div>
        <div className="embla-arrow-buttons-v1 lg:hidden">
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
      <div className="flex-between w-full py-6">
        <TourCategoriesFilter
          tourCategories={tourCategories}
          activeCategory={activeCategory}
          onCategoryChange={handleCategoryChange}
        />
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
      </div>
      <div className="embla-arrow-buttons-v1 tour-classification-slider w-full">
        <div className="embla flex-center" dir="rtl">
          <div className="embla__viewport" ref={emblaRef}>
            <div className="embla__container pb-[10px]">
              {activeTours?.length ? (
                slidesData.map((tourPair, index) => (
                  <div key={index} className="embla__slide">
                    {tourPair.map(tour => (
                      <TourCategoriesCard key={tour.id} tourDetail={tour} />
                    ))}
                  </div>
                ))
              ) : (
                <p className="w-full text-center">هیچ توری در این دسته‌بندی یافت نشد.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
