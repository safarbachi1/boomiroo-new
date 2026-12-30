'use client';

import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';

import useEmblaCarousel from 'embla-carousel-react';

function PreviewGallery({ images }) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: false,
    direction: 'rtl',
  });
  const [activeImage, setActiveImage] = useState({});
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState();
  const [prevBtnDisabled, setPrevBtnDisabled] = useState(true);
  const [nextBtnDisabled, setNextBtnDisabled] = useState(true);

  const onDotButtonClick = useCallback(
    index => {
      if (!emblaApi) return;
      emblaApi.scrollTo(index);
      setSelectedIndex(index);
    },
    [emblaApi],
  );

  const onInit = useCallback(emblaApi => {
    setScrollSnaps(emblaApi.scrollSnapList());
  }, []);

  const onSelect = useCallback(emblaApi => {
    setPrevBtnDisabled(!emblaApi.canScrollPrev());
    setNextBtnDisabled(!emblaApi.canScrollNext());
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, []);

  useEffect(() => {
    if (!emblaApi) return;

    onInit(emblaApi);
    onSelect(emblaApi);
    emblaApi.on('reInit', onInit);
    emblaApi.on('select', onSelect);
  }, [emblaApi, onInit, onSelect]);

  return (
    <>
      <div
        className="mt-[35px] hidden h-[405px] w-full flex-row items-center justify-center gap-[5px] md:flex"
        id="images"
      >
        {/* تصویر بزرگ */}
        <div className="h-full max-w-[50%] flex-1 overflow-hidden rounded-lg">
          <div className="flex-center relative h-full w-full cursor-pointer">
            <Image
              src={images[0].url}
              alt="accommodation image"
              fill
              className="transition-transform duration-300 hover:scale-105"
            />
          </div>
        </div>

        {/* تصاویر کوچک */}
        <div className="grid grid-cols-2 gap-[5px]">
          {images.slice(1, 5).map((item, index) => (
            <div
              key={index}
              className="relative h-[200px] w-[200px] cursor-pointer overflow-hidden rounded-lg lg:w-[240px] xl:w-[297px]"
            >
              <Image
                src={item.url}
                alt={`accommodation image ${index + 1}`}
                fill
                className="transition-transform duration-300 hover:scale-105"
              />
            </div>
          ))}
        </div>
      </div>
      <div className="gallery-slider relative mt-[20px] flex h-full w-full items-center justify-center overflow-hidden rounded-[12px] md:hidden">
        <div className="embla flex-center" dir="rtl">
          <div className="embla__viewport" ref={emblaRef}>
            <div className="embla__container">
              {images?.map((item, index) => (
                <div key={index} className="embla__slide">
                  <div className="relative h-[240px] w-full" onClick={() => setOpenDialog(true)}>
                    <Image
                      src={item.url}
                      alt="accommodation image"
                      height={1000}
                      width={1000}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="embla__controls">
          <div className="embla__dots rooms-controls flex-center absolute right-[50%] bottom-2 left-[50%] gap-[5px]">
            {images?.map((_, index) => (
              <button
                key={index}
                onClick={() => onDotButtonClick(index)}
                className={`embla__dot ${index === selectedIndex ? 'embla__dot--selected' : ''} `}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

export default PreviewGallery;
