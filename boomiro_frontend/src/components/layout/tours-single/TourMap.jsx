'use client';

import { SectionBox } from '@/components/ui/box';
import Icon from '@/components/ui/icon';
import { PlayIcon } from '@/icons';
import dynamic from 'next/dynamic';

const TourSingleMap = dynamic(() => import('@/components/ui/map/TourSingleMap'), {
  ssr: false,
  loading: () => (
    <div className="bg-brand-primary/10 h-[280px] w-full animate-pulse rounded-[12px] transition-all duration-200"></div>
  ),
});

function TourMap({ originCity = {}, destinationCities = [] }) {
  const origin = {
    lat: parseFloat(originCity?.latitude),
    lng: parseFloat(originCity?.longitude),
  };

  const lastDestination = destinationCities?.[destinationCities.length - 1] || {};

  const hasValidCoordinates =
    origin.lat &&
    origin.lng &&
    destinationCities.length > 0 &&
    destinationCities.every(city => parseFloat(city.latitude) && parseFloat(city.longitude));

  return (
    <SectionBox id="map" title={'نقشه'} contentClassName={'p-[25px_25.5px_26px]'}>
      <div className="flex-center h-full w-full">
        {hasValidCoordinates ? (
          <TourSingleMap origin={origin} destinationCities={destinationCities} />
        ) : (
          <div className="flex-center h-[280px] w-full rounded-[12px] bg-gray-100">
            <p>اطلاعات نقشه در دسترس نیست.</p>
          </div>
        )}
      </div>
      <div className="flex w-full items-center justify-between pt-[15px] pb-1">
        <div>
          <p>
            مبدا :<span className="mr-1">{originCity?.name || 'نامشخص'}</span>
          </p>
        </div>
        <div>
          <p>
            مقصد :<span className="mr-1">{lastDestination?.name || 'نامشخص'}</span>
          </p>
        </div>
      </div>
      <div className="relative mx-auto h-[1px] w-[calc(95%_-_32px)] border border-dashed">
        <Icon name={PlayIcon} className={'absolute -right-4 -bottom-2 h-4 w-4'} />
        <Icon name={PlayIcon} className={'absolute -bottom-2 -left-4 h-4 w-4 rotate-180'} />
      </div>
    </SectionBox>
  );
}
export default TourMap;
