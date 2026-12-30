'use client';

import dynamic from 'next/dynamic';

const ExactLocationMap = dynamic(() => import('./ExactLocationMap'), {
  ssr: false,
  loading: () => (
    <div className="bg-back-100 h-full w-full animate-pulse rounded-[18px]" />
  ),
});

export default function ExactLocationMapWrapper({ lat, lng }) {
  return <ExactLocationMap lat={lat} lng={lng} />;
}
