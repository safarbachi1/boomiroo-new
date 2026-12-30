'use client';

import { ArrowLeftIcon, ArrowRightIcon, TeamIcon } from '@/icons';
import { SectionBox } from '@components/ui/box';
import Icon from '@components/ui/icon';

import Autoplay from 'embla-carousel-autoplay';
import useEmblaCarousel from 'embla-carousel-react';
import { useCallback } from 'react';
import { TeamMemberCard } from '@components/ui/card';

export default function TeamMembers({ members }) {
  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: true,
      direction: 'rtl',
      align: 'center',
      breakpoints: {
        '(min-width: 768px)': {
          align: 'start',
        },
      },
    },
    [
      Autoplay({
        playOnInit: true,
        delay: 4000,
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

  if (!members?.length) return null;

  return (
    <SectionBox title="اعضای تیم" titleIcon={TeamIcon} variant="about-us">
      <div className="relative md:px-16">
        <div className="embla" dir="rtl">
          <div className="overflow-hidden" ref={emblaRef}>
            <div className="embla__container -ml-4 flex">
              {members.map(member => (
                <div
                  key={member.id}
                  className="embla__slide min-w-0 flex-shrink-0 flex-grow-0 basis-3/7 pl-4 md:basis-1/4 lg:basis-1/6"
                >
                  <TeamMemberCard member={member} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <button
          className="absolute top-1/2 right-0 hidden h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg border border-gray-200 bg-white p-2 shadow-md hover:bg-gray-50 disabled:opacity-40 lg:flex"
          onClick={onPrevButtonClick}
        >
          <Icon name={ArrowRightIcon} className="icon-gray" />
        </button>
        <button
          className="absolute top-1/2 left-0 hidden h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg border border-gray-200 bg-white p-2 shadow-md hover:bg-gray-50 disabled:opacity-40 lg:flex"
          onClick={onNextButtonClick}
        >
          <Icon name={ArrowLeftIcon} className="icon-gray" />
        </button>
      </div>
      {/* Mobile Buttons */}
      <div className="mt-4 flex items-center justify-center gap-4 lg:hidden">
        <button
          className="flex-center h-10 w-10 cursor-pointer rounded-lg border border-gray-200 bg-white p-2 shadow-md"
          onClick={onPrevButtonClick}
        >
          <Icon name={ArrowRightIcon} className="icon-gray" />
        </button>
        <button
          className="flex-center h-10 w-10 cursor-pointer rounded-lg border border-gray-200 bg-white p-2 shadow-md"
          onClick={onNextButtonClick}
        >
          <Icon name={ArrowLeftIcon} className="icon-gray" />
        </button>
      </div>
    </SectionBox>
  );
}
