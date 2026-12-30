import { useEffect } from 'react';
import { useMap } from 'react-leaflet';

export default function ResizeMapOnShow({ active }) {
  const map = useMap();

  useEffect(() => {
    if (active) {
      setTimeout(() => {
        map.invalidateSize();
      }, 100); // Delay ensures map is fully visible before resizing
    }
  }, [active, map]);

  return null;
}
