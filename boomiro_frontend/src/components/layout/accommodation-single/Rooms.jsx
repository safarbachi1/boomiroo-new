'use client';

import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';
import Icon from '@/components/ui/icon';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BuildingIcon,
  CheckIcon,
  CloseCircleIcon,
  CoinIcon,
  GalleryIcon,
  InfoCircleIcon,
  RelaxEmojiIcon,
} from '@/icons';
import useEmblaCarousel from 'embla-carousel-react';
import { usePublicStore } from '@/app/store/publicStore';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/shadcn/tooltip';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/shadcn/dialog';
function Rooms({ rooms }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: false,
    direction: 'rtl',
  });
  const [prevBtnDisabled, setPrevBtnDisabled] = useState(true);
  const [nextBtnDisabled, setNextBtnDisabled] = useState(true);
  const [imageIndexes, setImageIndexes] = useState({});
  const [openDialog, setOpenDialog] = useState(false);
  const [activeRoomImages, setActiveRoomImages] = useState([]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  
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
  
  const setRoomId = usePublicStore(state => state.setRoomId);
  const setRoomDetails = usePublicStore(state => state.setRoomDetails);
  const roomId = usePublicStore(state => state.roomId);
  const handleImagePrev = useCallback((roomIndex, totalImages) => {
    setImageIndexes(prev => ({
      ...prev,
      [roomIndex]: ((prev[roomIndex] || 0) - 1 + totalImages) % totalImages,
    }));
  }, []);

  const handleImageNext = useCallback((roomIndex, totalImages) => {
    setImageIndexes(prev => ({
      ...prev,
      [roomIndex]: ((prev[roomIndex] || 0) + 1) % totalImages,
    }));
  }, []);

  const handleImageClick = useCallback((images, imageIndex) => {
    setActiveRoomImages(images);
    setActiveImageIndex(imageIndex);
    setOpenDialog(true);
  }, []);

  const onThumbClick = useCallback(
    index => {
      if (!emblaMainApi || !emblaThumbsApi) return;
      emblaMainApi.scrollTo(index);
    },
    [emblaMainApi, emblaThumbsApi],
  );

  const onModalSelect = useCallback(() => {
    if (!emblaMainApi || !emblaThumbsApi) return;
    setActiveImageIndex(emblaMainApi.selectedScrollSnap());
    emblaThumbsApi.scrollTo(emblaMainApi.selectedScrollSnap());
  }, [emblaMainApi, emblaThumbsApi]);

  useEffect(() => {
    if (!emblaMainApi) return;
    onModalSelect();
    emblaMainApi.on('select', onModalSelect).on('reInit', onModalSelect);
  }, [emblaMainApi, onModalSelect]);

  useEffect(() => {
    if (!emblaMainApi || !emblaThumbsApi) return;
    emblaMainApi.scrollTo(activeImageIndex);
  }, [activeImageIndex, emblaMainApi, emblaThumbsApi]);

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

  const onInit = useCallback(() => {}, []);

  const onSelect = useCallback(
    emblaApi => {
      const index = emblaApi.selectedScrollSnap();
      setSelectedIndex(index);
      setPrevBtnDisabled(!emblaApi.canScrollPrev());
      setNextBtnDisabled(!emblaApi.canScrollNext());

      if (rooms && rooms.length > index) {
        setRoomId(rooms[index]?.id);
        setRoomDetails({
          max: rooms[index]?.max_capacity,
          min: rooms[index]?.min_capacity,
          extra_price: rooms[index].extra_price,
        });
      }
    },
    [rooms, rooms.length],
  );

  useEffect(() => {
    if (!emblaApi) return;

    onInit(emblaApi);
    onSelect(emblaApi);
    emblaApi.on('reInit', onInit).on('reInit', onSelect).on('select', onSelect);
  }, [emblaApi, onInit, onSelect]);

  if (!rooms?.length) return;

  return (
    <section
      className="flex-center mt-[24px] h-full w-full rounded-[12px] border border-[#E0E6F2] bg-white p-[20px]"
      id="rooms"
    >
      <div className="flex-center w-full flex-col gap-[18px]">
        <div className="rooms-slider flex-center relative h-full w-full">
          <div className="embla flex-center" dir="rtl">
            <div className="embla__viewport" ref={emblaRef}>
              <div className="embla__container">
                {rooms.map((item, index) => {
                  const currentImageIndex = imageIndexes[index] || 0;
                  const hasMultipleImages = item?.images?.length > 1;
                  
                  return (
                    <div key={index} className="embla__slide">
                      <div
                        className={`bg-back-50 relative grid w-full grid-cols-1 items-center justify-start gap-[16px] rounded-[12px] border border-[#E0E6F2] !p-[16px] lg:grid-cols-3`}
                      >
                        {item.id === roomId && (
                          <div className="flex-center bg-brand-primary absolute top-1 right-2 z-10 gap-1 rounded-full px-2 py-1 text-xs text-white">
                            <Icon name={CheckIcon} className="icon-16 icon-white" />
                            انتخاب شده
                          </div>
                        )}
                        <div className="flex-center">
                          <div className="flex-center relative h-[150px] w-full rounded-[8px] group">
                            <Image
                              src={item?.images[currentImageIndex]?.url}
                              alt={`عکس ${item?.name}`}
                              width={160}
                              height={200}
                              className="h-full w-full rounded-[8px] cursor-pointer"
                              onClick={() => handleImageClick(item?.images, currentImageIndex)}
                            />
                            {hasMultipleImages && (
                              <>
                                <button
                                  onClick={() => handleImagePrev(index, item.images.length)}
                                  className="flex-center absolute right-2 top-1/2 -translate-y-1/2 h-[32px] w-[32px] rounded-full bg-white/90 shadow-md opacity-0 group-hover:opacity-100 transition-opacity z-10"
                                  type="button"
                                >
                                  <Icon name={ArrowRightIcon} className="icon-16 icon-txt-900" />
                                </button>
                                <button
                                  onClick={() => handleImageNext(index, item.images.length)}
                                  className="flex-center absolute left-2 top-1/2 -translate-y-1/2 h-[32px] w-[32px] rounded-full bg-white/90 shadow-md opacity-0 group-hover:opacity-100 transition-opacity z-10"
                                  type="button"
                                >
                                  <Icon name={ArrowLeftIcon} className="icon-16 icon-txt-900" />
                                </button>
                                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1 z-10">
                                  {item.images.map((_, imgIdx) => (
                                    <div
                                      key={imgIdx}
                                      className={`h-1.5 w-1.5 rounded-full transition-all ${
                                        imgIdx === currentImageIndex
                                          ? 'bg-white w-3'
                                          : 'bg-white/60'
                                      }`}
                                    />
                                  ))}
                                </div>
                              </>
                            )}
                            {item?.description && (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <div className="flex-center bg-back-200 absolute top-2 right-2 z-10 h-[30px] w-[30px] cursor-pointer rounded-full  shadow-md transition-colors">
                                    <Icon name={InfoCircleIcon} className="icon-15 icon-primary" />
                                  </div>
                                </TooltipTrigger>
                                <TooltipContent
                                  className="text-txt-900 border-input max-w-[300px] border !bg-white shadow-lg"
                                  arrowClassName="bg-white fill-white"
                                >
                                  <div
                                    className="text-right text-[14px] break-words"
                                    dangerouslySetInnerHTML={{ __html: item?.description || '' }}
                                  />
                                </TooltipContent>
                              </Tooltip>
                            )}
                          </div>
                        </div>
                        <div className="col-span-2 grid grid-cols-1 items-start justify-start gap-[12px]">
                          <div className="flex items-center justify-start overflow-hidden">
                            <p className="text-txt-900 text-right text-[16px] font-[600] lg:text-[20px] truncate w-full">
                              {item?.name}
                            </p>
                          </div>
                          <div className="grid w-full grid-cols-2 gap-[16px]">
                            <div className="flex-start h-auto w-full gap-[4px] rounded-[8px] border border-[#E0E6F2] bg-white p-[5px_7px]">
                              <span className="flex-center bg-back-200 h-[30px] w-[30px] rounded-full p-[7px]">
                                <Icon
                                  name={BuildingIcon}
                                  className="icon-black location-icon-searchbar"
                                />
                              </span>
                              <p className="text-txt-900 text-center text-[12px] lg:text-[14px]">
                                حداقل ظرفیت :{item?.min_capacity} , حداکثر ظرفیت :
                                {item?.max_capacity}
                              </p>
                            </div>
                            <div className="flex-start h-auto w-full gap-[4px] rounded-[8px] border border-[#E0E6F2] bg-white p-[5px_7px]">
                              <span className="flex-center bg-back-200 h-[30px] w-[30px] rounded-full p-[7px]">
                                <Icon
                                  name={CoinIcon}
                                  className="icon-black location-icon-searchbar"
                                />
                              </span>
                              <p className="text-txt-900 text-center text-[12px] lg:text-[14px]">
                                {Number(item?.price).toLocaleString('fa-IR')} تومان به ازای هر شب
                              </p>
                            </div>
                            <div className="flex-start col-span-2 h-full w-full gap-[4px] rounded-[8px] border border-[#E0E6F2] bg-white p-[8px]">
                              <span className="flex-center bg-back-200 h-[30px] w-[30px] rounded-full p-[7px]">
                                <Icon
                                  name={RelaxEmojiIcon}
                                  className="icon-black location-icon-searchbar"
                                />
                              </span>
                              <p className="text-txt-900 text-right text-[12px]">
                                {item?.facilities.join(' - ')}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {rooms?.length > 1 ? (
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
              {rooms.map((_, index) => (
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
        ) : null}
      </div>

      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="!mt-[15px] flex !max-h-[90vh] w-[90%] !max-w-[1440px] flex-col items-center justify-start py-[10px] md:rounded-[32px] xl:w-[80%]">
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
          
          <div className="more-gallery-images-slider1 w-full pt-5">
            <div className="embla">
              <div className="embla__viewport" ref={emblaMainRef}>
                <div className="embla__container">
                  {activeRoomImages?.map((image, index) => (
                    <div className="embla__slide" key={index}>
                      <Image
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
                    {activeRoomImages?.map((image, index) => (
                      <div
                        key={index}
                        className={'embla-thumbs__slide !w-[100px] opacity-50 transition-opacity duration-600'.concat(
                          index === activeImageIndex ? ' embla-thumbs__slide--selected opacity-100' : '',
                        )}
                      >
                        <Image
                          src={image.url}
                          onClick={() => onThumbClick(index)}
                          width={150}
                          height={100}
                          alt={`image-${index}`}
                          className="embla-thumbs__slide__img h-full w-full cursor-pointer"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}

export default Rooms;
