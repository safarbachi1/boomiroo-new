'use client';

import useEmblaCarousel from 'embla-carousel-react';
import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';

function GalleryMoreImages({ images, activeIndex }) {
  const [selectedIndex, setSelectedIndex] = useState(activeIndex);
  const [emblaMainRef, emblaMainApi] = useEmblaCarousel({
    loop: false,
    direction: 'rtl',
  });
  const [emblaThumbsRef, emblaThumbsApi] = useEmblaCarousel({
    containScroll: 'keepSnaps',
    dragFree: false,
    direction: 'rtl',
    loop: false,
  });

  const onThumbClick = useCallback(
    index => {
      if (!emblaMainApi || !emblaThumbsApi) return;
      emblaMainApi.scrollTo(index);
    },
    [emblaMainApi, emblaThumbsApi],
  );

  const onSelect = useCallback(() => {
    if (!emblaMainApi || !emblaThumbsApi) return;
    setSelectedIndex(emblaMainApi.selectedScrollSnap());
    emblaThumbsApi.scrollTo(emblaMainApi.selectedScrollSnap());
  }, [emblaMainApi, emblaThumbsApi, setSelectedIndex]);

  useEffect(() => {
    if (!emblaMainApi) return;
    onSelect();

    emblaMainApi.on('select', onSelect).on('reInit', onSelect);
  }, [emblaMainApi, onSelect]);

  useEffect(() => {
    setSelectedIndex(activeIndex);
    if (!emblaMainApi || !emblaThumbsApi) return;
    emblaMainApi.scrollTo(activeIndex);
  }, [activeIndex, emblaMainApi]);

  return (
    <div className="more-gallery-images-slider1 w-full pt-5">
      <div className="embla">
        <div className="embla__viewport" ref={emblaMainRef}>
          <div className="embla__container">
            {images?.map((image, index) => (
              <div className="embla__slide" key={index}>
                <Image
                  key={index}
                  src={image.url}
                  width={300}
                  height={200}
                  alt={`image-${index}`}
                  className="embla__slide__img h-full w-full"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="embla-thumbs">
          <div className="embla-thumbs__viewport" ref={emblaThumbsRef}>
            <div className="embla-thumbs__container">
              {images?.map((image, index) => (
                <div
                  key={index}
                  className={'embla-thumbs__slide !w-[100px] opacity-50 transition-opacity duration-600'.concat(
                    index === selectedIndex ? 'embla-thumbs__slide--selected opacity-100' : '',
                  )}
                >
                  <Image
                    key={index}
                    src={image.url}
                    onClick={() => onThumbClick(index)}
                    width={150}
                    height={100}
                    alt={`image-${index}`}
                    className="embla-thumbs__slide__img h-full w-full"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default GalleryMoreImages;
