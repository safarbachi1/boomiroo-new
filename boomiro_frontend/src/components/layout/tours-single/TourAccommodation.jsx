'use client';

import { SectionBox } from '@/components/ui/box';
import useEmblaCarousel from 'embla-carousel-react';
import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';
import Icon from '@/components/ui/icon';
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon } from '@/icons';
import { usePublicStore } from '@/app/store/publicStore';

const layoutPattern = [
  'col-span-2 row-span-2',
  'col-span-1 row-span-1',
  'col-span-1 row-span-1',
  'col-span-1 row-span-1',
  'col-span-1 row-span-1',
];

function TourAccommodation({ accommodations }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [prevBtnDisabled, setPrevBtnDisabled] = useState(true);
  const [nextBtnDisabled, setNextBtnDisabled] = useState(true);
  const setSelectedTourAccommodationId = usePublicStore(
    state => state.setSelectedTourAccommodationId,
  );
  const selectedTourAccommodationId = usePublicStore(state => state.selectedTourAccommodationId);

  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: false,
    align: 'start',
    direction: 'rtl',
  });

  const accommodationsData = accommodations || [];

  const onPrevButtonClick = useCallback(() => {
    if (!emblaApi) return;
    emblaApi.scrollPrev();
  }, [emblaApi]);

  const onNextButtonClick = useCallback(() => {
    if (!emblaApi) return;
    emblaApi.scrollNext();
  }, [emblaApi]);

  const onDotButtonClick = useCallback(
    index => {
      if (!emblaApi) return;
      emblaApi.scrollTo(index);
      setSelectedIndex(index);
    },
    [emblaApi],
  );

  const onInit = useCallback(
    emblaApi => {
      // Initialize first accommodation
      if (accommodationsData && accommodationsData.length > 0) {
        setSelectedTourAccommodationId(accommodationsData[0]?.id);
      }
    },
    [accommodationsData, setSelectedTourAccommodationId],
  );

  const onSelect = useCallback(
    emblaApi => {
      const index = emblaApi.selectedScrollSnap();
      setSelectedIndex(index);
      setPrevBtnDisabled(!emblaApi.canScrollPrev());
      setNextBtnDisabled(!emblaApi.canScrollNext());

      if (accommodationsData && accommodationsData.length > index) {
        setSelectedTourAccommodationId(accommodationsData[index]?.id);
      }
    },
    [accommodationsData, setSelectedTourAccommodationId],
  );

  function chunkArray(array, size) {
    if (!Array.isArray(array)) {
      return [];
    }
    const chunks = [];

    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  }

  useEffect(() => {
    if (!emblaApi) return;

    onInit(emblaApi);
    onSelect(emblaApi);
    emblaApi.on('reInit', onInit).on('reInit', onSelect).on('select', onSelect);
  }, [emblaApi, onInit, onSelect]);

  if (!accommodations?.length) return;

  return (
    <SectionBox
      id="accommodation"
      title={'اقامتگاه'}
      contentClassName={'space-y-6 p-[17px_21px_29px]'}
    >
      <div className="accommodations-tour-single-slider flex-center relative h-full w-full flex-col gap-[18px]">
        <div className="embla flex-center w-full !max-w-full" dir="rtl">
          <div className="embla__viewport !block w-full" ref={emblaRef}>
            <div className="embla__container w-full">
              {accommodationsData?.map((accommodation, index) => {
                const tourChunks = chunkArray(accommodation.images, 1);
                return (
                  <div key={accommodation.id || index} className="embla__slide flex flex-col gap-3">
                    {accommodation.id === selectedTourAccommodationId && (
                      <div className="flex-center bg-brand-primary w-fit gap-1 rounded-full px-2 py-1 text-xs text-white">
                        <Icon name={CheckIcon} className="icon-16 icon-white" />
                        انتخاب شده
                      </div>
                    )}
                    <p className="text-justify text-[12px]/6">{accommodation?.description}</p>
                    <div className="grid h-[179px] grid-cols-4 grid-rows-2 gap-x-[12px] gap-y-[8px]">
                      {tourChunks.map((item, indx) => {
                        const { id, url } = item[0];

                        return (
                          <div
                            key={id}
                            className={`${layoutPattern[indx]} relative h-full w-full overflow-hidden rounded-md`}
                          >
                            <Image
                              src={url}
                              fill
                              sizes="100%"
                              alt="12"
                              className="h-full w-full object-cover"
                            />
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

        {accommodationsData?.length > 1 && (
          <div className="flex-center rooms-controls h-[40px] w-full gap-[5px]">
            <button
              className="embla__button embla__button--prev cursor-pointer"
              type="button"
              onClick={onPrevButtonClick}
              disabled={prevBtnDisabled}
            >
              <Icon
                name={ArrowRightIcon}
                className={`${prevBtnDisabled ? 'icon-disabled' : 'icon-txt-900'}`}
              />
            </button>
            <div className="embla__dots">
              {accommodationsData.map((_, index) => (
                <button
                  key={index}
                  onClick={() => onDotButtonClick(index)}
                  className={`embla__dot ${index === selectedIndex ? 'embla__dot--selected' : ''}`}
                />
              ))}
            </div>
            <button
              className="embla__button embla__button--next cursor-pointer"
              type="button"
              onClick={onNextButtonClick}
              disabled={nextBtnDisabled}
            >
              <Icon
                name={ArrowLeftIcon}
                className={`${nextBtnDisabled ? 'icon-disabled' : 'icon-txt-900'}`}
              />
            </button>
          </div>
        )}
      </div>
    </SectionBox>
  );
}

export default TourAccommodation;
