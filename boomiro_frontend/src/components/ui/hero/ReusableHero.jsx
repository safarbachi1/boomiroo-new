'use client';
import Image from 'next/image';
import { useMediaQuery } from '@/hooks/useMediaQuery';

export default function ReusableHero({ heroBanners, heroTitle, heroSubtitle }) {
  const isMobile = useMediaQuery('only screen and (max-width: 764px)');
  return (
    <div className="group relative mt-13.5 h-85 w-full overflow-hidden rounded-4xl">
      <div className="absolute inset-0 z-1 bg-black/30"></div>
      <Image
        src={isMobile ? heroBanners?.data?.[0].image_mobile : heroBanners?.data?.[0].image_desktop}
        alt="boomigram header"
        fill
        className="z-0 object-cover transition-all duration-700 group-hover:scale-105"
        priority
      />
      <div className="absolute inset-0 z-2 my-9.25 flex flex-col items-center justify-end text-white">
        <div className="flex flex-col gap-3 text-center text-[26px] font-semibold md:gap-4 md:text-[32px] lg:gap-7.5">
          <h1>{heroTitle}</h1>
          <h2>{heroSubtitle}</h2>
        </div>
      </div>
    </div>
  );
}
