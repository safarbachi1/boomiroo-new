'use client';

import { useEffect } from 'react';
import { useMap } from 'react-leaflet';

export default function ZoomWatcher({ onZoomChange }) {
  const map = useMap();

  useEffect(() => {
    const handleZoom = () => {
      const currentZoom = map.getZoom();
      onZoomChange(currentZoom);
    };

    map.on('zoomend', handleZoom);

    // Initial trigger
    handleZoom();

    return () => {
      map.off('zoomend', handleZoom);
    };
  }, [map, onZoomChange]);

  return null;
}
