'use client';

import Image from 'next/image';

import ToursSearchLandingHeroSearchbar from '@/components/ui/searchbar/ToursSearchLandingHeroSearchbar';
import { useEffect, useState, useTransition } from 'react';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useSearchParams } from 'next/navigation';
import { TourBannerSkeleton } from '../loading/skeleton';
import { getBanner } from '@/lib/server/actions/general';

function TourSearchHero({ filtersData, initialBanner }) {
  const [banner, setBanner] = useState(initialBanner);
  const [isPending, startTransition] = useTransition();
  const isMobile = useMediaQuery('only screen and (max-width: 764px)');

  const searchParams = useSearchParams();
  const destinationCityId = searchParams.get('destination_city_id');

  useEffect(() => {
    if (destinationCityId) {
      startTransition(async () => {
        const { bannerRes } = await getBanner('tour', 'landing', destinationCityId, 'city');
        setBanner(bannerRes);
      });
    }
  }, [destinationCityId]);

  return (
    <section className="relative w-full rounded-4xl">
      {isPending ? (
        <TourBannerSkeleton />
      ) : (
        <div className="relative h-[160px] w-full overflow-hidden rounded-4xl md:h-[254px]">
          <Image
            src={
              banner
                ? isMobile
                  ? banner[0].image_mobile
                  : banner[0].image_desktop
                : "/assets/img/background/bg-loading-tour.png"
            }
            alt="Hero background"
            fill
            priority
            className="inset-0 z-0 h-full w-full object-cover"
          />
        </div>
      )}
      <ToursSearchLandingHeroSearchbar filtersData={filtersData} />
    </section>
  );
}

export default TourSearchHero;
