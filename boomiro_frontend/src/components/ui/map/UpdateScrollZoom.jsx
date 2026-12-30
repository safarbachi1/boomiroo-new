// UpdateScrollZoom.tsx
'use client';

import { useEffect } from 'react';
import { useMap } from 'react-leaflet';

function UpdateScrollZoom({ enabled }) {
  const map = useMap();

  useEffect(() => {
    if (enabled) {
      map.scrollWheelZoom.enable();
    } else {
      map.scrollWheelZoom.disable();
    }
  }, [enabled, map]);

  return null;
}

export default UpdateScrollZoom;
