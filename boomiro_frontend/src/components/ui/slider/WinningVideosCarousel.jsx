'use client';
import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';

import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import Icon from '@/components/ui/icon';
import {
  ArrowCircleLeft,
  ArrowCircleRight,
  CloseCircleIcon,
  EyeIcon,
  GalleryIcon,
  VideoPlayIcon,
  VideoSendWhere,
} from '@/icons';
import { MediaPlayer, MediaProvider } from '@vidstack/react';
import { PlyrLayout, plyrLayoutIcons } from '@vidstack/react/player/layouts/plyr';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/shadcn/dialog';

export default function WinningVideosCarousel({ winningVideos }) {
  const [prevBtnDisabled, setPrevBtnDisabled] = useState(true);
  const [nextBtnDisabled, setNextBtnDisabled] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: true,
      direction: 'rtl',
    },
    [
      Autoplay({
        playOnInit: true,
        delay: 3000,
        stopOnInteraction: true,
      }),
    ],
  );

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
  return (
    <div className="bg-brand-secondary relative h-65 rounded-2xl lg:h-75 xl:h-83">
      <Image
        src={"/assets/img/boomigram/winning-videos-bg.png"}
        fill
        alt="winning video background"
        className="absolute inset-0 z-0 w-full"
      />
      <div className="flex items-center justify-center gap-3.25 pt-11">
        <Icon name={VideoSendWhere} />
        <h2 className="text-[26px] font-semibold text-white md:text-[32px]">
          ویدئو های برنده بومیرام
        </h2>
      </div>
      <section className="winning-videos-slider flex-center relative mx-auto mt-6.25 w-[95%] flex-col xl:w-full">
        <div className="embla__buttons hidden xl:block">
          <button
            className="embla__button embla__button--prev absolute top-0 right-7 bottom-0 my-auto h-9.25 w-9.25 cursor-pointer"
            onClick={onPrevButtonClick}
            disabled={prevBtnDisabled}
          >
            <Icon name={ArrowCircleRight} />
          </button>
          <button
            className="embla__button embla__button--next absolute top-0 bottom-0 left-7 my-auto h-9.25 w-9.25 cursor-pointer"
            onClick={onNextButtonClick}
            disabled={nextBtnDisabled}
          >
            <Icon name={ArrowCircleLeft} />
          </button>
        </div>
        <div className="embla flex-center relative !max-w-222" dir="rtl">
          <div className="embla__viewport" ref={emblaRef}>
            <div className="embla__container gap-5 lg:gap-10">
              {winningVideos?.data?.map((video, index) => (
                <div key={index} className="embla__slide last:ml-5 lg:last:ml-10">
                  <div
                    onClick={() => {
                      setSelectedVideo(video); // pass the whole video object or just src
                      setOpenDialog(true);
                    }}
                    className="relative h-51 w-49 cursor-pointer overflow-hidden rounded-4xl md:h-61 md:w-59 lg:h-68 lg:w-67"
                  >
                    <div className="absolute top-[10px] left-[16px] z-10 flex items-center gap-1 text-sm font-extrabold text-white">
                      <span>
                        {video?.formatted_views} بازدید{' '}
                        {video?.view_type === 'story' ? 'استوری' : 'پست'}
                      </span>

                      <Icon name={EyeIcon} className="h-4 w-4" />
                    </div>
                    <div className="absolute right-0 bottom-[8px] left-0 z-10 mx-auto text-center font-extrabold text-white">
                      <span>{video?.prize_amount_display}</span>
                    </div>
                    <div className="absolute inset-0 z-1 bg-black/20"></div>
                    <Image
                      src={video?.cover_image}
                      alt={video?.title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="z-0 object-cover"
                    />
                    <div className="flex-center absolute inset-0 z-10">
                      <Icon name={VideoPlayIcon} className="icon-white [&>svg]:h-12 [&>svg]:w-12" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      <div className={`flex-start relative w-full self-start`}>
        <Dialog open={openDialog} onOpenChange={setOpenDialog}>
          <DialogContent className="mt-[10px] flex h-[95%] w-[80%] max-w-[900px] min-w-[80%] flex-col items-center justify-start rounded-[16px] !p-0 py-[10px] md:w-[70%] md:min-w-[70%] lg:w-[60%] lg:min-w-[60%] xl:w-[40%] xl:min-w-[40%]">
            <DialogHeader className="flex-center">
              <DialogTitle className="hidden"></DialogTitle>
              <div className="masked-icon absolute top-[-30px] h-[70px] w-[70px]">
                <Icon name={GalleryIcon} className="icon-login icon-white" />
              </div>
            </DialogHeader>
            <div className="flex-end mt-[0] w-full border-b border-b-[#D9D9D9] pb-[20px]">
              <button
                className="flex-center masked-icon h-[35px] w-[40px] cursor-pointer self-end"
                onClick={() => setOpenDialog(false)}
              >
                <Icon name={CloseCircleIcon} />
              </button>
            </div>
            <div className="flex h-full w-full flex-col items-center gap-[10px]">
              <MediaPlayer
                title={selectedVideo?.title}
                src={selectedVideo?.video_file}
                playsInline
                autoPlay
                className="h-full w-full"
              >
                <MediaProvider className="[&>video]:!h-full [&>video]:!border-none"></MediaProvider>
                <PlyrLayout icons={plyrLayoutIcons} />
              </MediaPlayer>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
