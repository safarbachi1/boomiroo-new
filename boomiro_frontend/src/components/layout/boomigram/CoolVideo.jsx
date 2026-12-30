'use client';
import Image from 'next/image';

import { CameraCoolVideo, LineArrow } from '@/icons';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import Icon from '@/components/ui/icon';
import { useCallback, useEffect, useRef, useState } from 'react';

const SyncedCarousel = () => {
  // Sample data - replace with your actual data
  const items = [
    {
      text: 'یه دورهمی دور آتیش',
      image: '/assets/img/boomigram/island-and-mountain.png',
      alt: 'island and mountain 1',
    },
    {
      text: 'یه سفر به کوهستان',
      image: '/assets/img/boomigram/island-and-mountain.png',
      alt: 'island and mountain 2',
    },
    {
      text: 'یه شب زیر ستاره‌ها',
      image: '/assets/img/boomigram/island-and-mountain.png',
      alt: 'island and mountain 3',
    },
    {
      text: 'یه روز کنار دریا',
      image: '/assets/img/boomigram/island-and-mountain.png',
      alt: 'island and mountain 4',
    },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const intervalRef = useRef(null);

  // Auto-advance slides
  useEffect(() => {
    // Start first transition after 500ms
    const startTimer = setTimeout(() => {
      goToNext();
    }, 500);

    // Set up recurring interval after first transition
    const setupInterval = setTimeout(() => {
      intervalRef.current = setInterval(() => {
        goToNext();
      }, 2500); // 2.5 seconds between slides
    }, 500);

    return () => {
      clearTimeout(startTimer);
      clearTimeout(setupInterval);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const goToNext = () => {
    if (isAnimating) return;

    setIsAnimating(true);
    setCurrentIndex(prevIndex => (prevIndex + 1) % items.length);

    // Reset animation state after transition
    setTimeout(() => {
      setIsAnimating(false);
    }, 800);
  };

  return (
    <section className="relative mt-60 flex h-75.5 flex-col justify-end lg:mt-15">
      <div className="flex h-auto max-w-full flex-col-reverse items-center justify-between gap-4 rounded-2xl bg-white p-4 shadow-[0_4px_15px_0_rgba(0,0,0,0.10)] lg:h-54 lg:flex-row lg:gap-0">
        <div className="flex max-w-full flex-wrap items-center justify-center gap-2.25 sm:flex-nowrap lg:w-[71%]">
          <Icon name={CameraCoolVideo} className="h-[80px] w-[80px] sm:w-auto" />
          <div className="flex flex-1 flex-col gap-5">
            <h4 className="text-[24px] font-semibold text-nowrap sm:text-[26px] md:text-[32px]">
              یه ویدئو باحال چی رو نشون میده?
            </h4>
            <div className="flex items-center gap-9">
              {/* Text Carousel Container */}
              <div className="relative h-8 overflow-hidden md:h-10">
                <div
                  className="flex flex-col transition-transform duration-800 ease-in-out"
                  style={{
                    transform: `translateY(-${currentIndex * (100 / items.length)}%)`,
                    height: `${items.length * 100}%`,
                  }}
                >
                  {items.map((item, index) => (
                    <div
                      key={index}
                      className={`flex h-8 items-center justify-start transition-all duration-800 ease-in-out md:h-10 ${
                        index === currentIndex
                          ? 'translate-y-0 transform opacity-100'
                          : 'translate-y-2 transform opacity-30'
                      }`}
                      style={{ height: `${100 / items.length}%` }}
                    >
                      <span className="text-xl font-semibold whitespace-nowrap md:text-2xl">
                        {item.text}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="hidden xl:block xl:max-w-[60%]">
                <Icon name={LineArrow} />
              </div>
            </div>
          </div>
        </div>

        {/* Image Carousel Container */}
        <div className="relative -mt-28 h-[190px] w-[190px] overflow-hidden rounded-lg md:h-[264px] md:w-[264px]">
          <div
            className="flex flex-col transition-transform duration-800 ease-in-out"
            style={{
              transform: `translateY(-${currentIndex * (100 / items.length)}%)`,
              height: `${items.length * 100}%`,
            }}
          >
            {items.map((item, index) => (
              <div
                key={index}
                className={`relative transition-all duration-800 ease-in-out ${
                  index === currentIndex
                    ? 'translate-y-0 transform opacity-100'
                    : '-translate-y-2 transform opacity-30'
                } p-2`} // Added padding to create gap
                style={{ height: `${100 / items.length}%` }}
              >
                <div className="relative mx-auto h-[190px] w-auto overflow-hidden rounded-lg md:h-[264px]">
                  <Image
                    src={item.image}
                    fill
                    alt={item.alt}
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-contain"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default SyncedCarousel;
