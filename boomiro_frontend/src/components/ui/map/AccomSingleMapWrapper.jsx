'use client';

import dynamic from 'next/dynamic';

const AccomSingleMap = dynamic(() => import('./AccomSingleMap'), {
  ssr: false,
});

export default function AccomSingleMapWrapper({ lat, lng }) {
  return <AccomSingleMap lat={lat} lng={lng} />;
}
