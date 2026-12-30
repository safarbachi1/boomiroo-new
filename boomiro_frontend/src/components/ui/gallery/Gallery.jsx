'use client';

import Image from 'next/image';
import Icon from '../icon';
import {
  ArrowLeftIcon,
  CloseCircleIcon,
  GalleryIcon,
  HomeTwoIcon,
  LikeIcon,
  ShareIcon,
} from '@/icons';
import { useCallback, useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../shadcn/dialog';
import useEmblaCarousel from 'embla-carousel-react';
import GalleryMoreImages from './GalleryMoreImages';
import { AddToFavoriteButton, ShareButton } from '../button';

function Gallery({ mainImage, images, id, type, isFavorited }) {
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
  const [activeIndex, setActiveIndex] = useState(0);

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
        className="group mt-[15px] hidden h-[350px] w-full flex-row items-center justify-center gap-[5px] md:flex"
        id="images"
      >
        {/* تصویر بزرگ */}
        <div
          className="h-full max-w-[50%] flex-1 overflow-hidden rounded-lg"
          onClick={() => {
            setActiveIndex(0);
            setOpenDialog(true);
          }}
        >
          <div className="flex-center relative h-full w-full cursor-pointer">
            <Image
              src={images?.length ? images[0].url : ''}
              alt="accommodation image"
              fill
              className="transition-all duration-300 group-hover:grayscale hover:scale-105 hover:grayscale-0"
            />
          </div>
        </div>

        {/* تصاویر کوچک */}
        <div className="grid grid-cols-2 gap-[5px]">
          {images?.slice(1, 5).map((item, index) => (
            <div
              key={index}
              className="relative h-[175px] w-[200px] cursor-pointer overflow-hidden rounded-lg lg:w-[240px] xl:w-[297px]"
              onClick={() => {
                setActiveIndex(index + 1);
                setOpenDialog(true);
              }}
            >
              <Image
                src={item.url}
                alt={`accommodation image ${index + 1}`}
                fill
                className="transition-all duration-300 group-hover:grayscale hover:scale-105 hover:grayscale-0"
              />

              {images?.length > 5 && index === 3 ? (
                <Dialog open={openDialog} onOpenChange={setOpenDialog}>
                  <DialogTrigger asChild>
                    <button className="flex-center text-txt-900 absolute bottom-2 left-3 h-[24px] w-auto cursor-pointer gap-[6px] rounded-[4px] bg-white p-[4px] text-[12px] transition-all duration-200 hover:scale-107">
                      <Icon name={GalleryIcon} className="icon-primary" />
                      {Number(images?.length - 5)} تصویر
                      <Icon name={ArrowLeftIcon} xs />
                    </button>
                  </DialogTrigger>
                </Dialog>
              ) : null}
            </div>
          ))}
          <Dialog open={openDialog} onOpenChange={setOpenDialog}>
            <DialogContent className="! mt-[15px] flex !max-h-[90vh] w-[90%] !max-w-[1440px] flex-col items-center justify-start py-[10px] md:rounded-[32px] xl:w-[80%]">
              <DialogHeader className="flex-center">
                <DialogTitle className="hidden"></DialogTitle>
                <div className="masked-icon absolute top-[-30px] h-[70px] w-[70px]">
                  <Icon name={GalleryIcon} className="icon-login icon-white" />
                </div>
              </DialogHeader>
              <button
                className="flex-center masked-icon h-[35px] w-[40px] cursor-pointer self-end"
                onClick={() => setOpenDialog(false)}
              >
                <Icon name={CloseCircleIcon} />
              </button>
              <GalleryMoreImages images={images} activeIndex={activeIndex} />
            </DialogContent>
          </Dialog>
        </div>
      </div>
      <div className="group gallery-slider relative mt-[20px] flex h-full w-full items-center justify-center overflow-hidden rounded-[12px] md:hidden">
        <div className="absolute top-2 left-2 z-10 flex items-center justify-center gap-[12px]">
          <AddToFavoriteButton type={type} id={id} isFavorited={isFavorited} isGallery />
          <ShareButton isGallery />
        </div>
        <div className="embla flex-center" dir="rtl">
          <div className="embla__viewport" ref={emblaRef}>
            <div className="embla__container">
              {images?.map((item, index) => (
                <div key={index} className="embla__slide">
                  <div
                    className="relative h-[240px] w-full cursor-pointer"
                    onClick={() => setOpenDialog(true)}
                  >
                    <Image
                      src={item.url}
                      alt="accommodation image"
                      height={1000}
                      width={1000}
                      className="h-full w-full object-cover transition-all duration-300 group-hover:grayscale hover:grayscale-0"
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

export default Gallery;
