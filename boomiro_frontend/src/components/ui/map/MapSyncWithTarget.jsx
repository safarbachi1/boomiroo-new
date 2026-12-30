import { useMap } from 'react-leaflet';
import { useEffect } from 'react';

export default function MapSyncWithTarget({ targetId, accommodations, coords }) {
  const map = useMap();

  useEffect(() => {
    if (!map) return;

    // ✅ اولویت با coords
    if (coords && coords.length === 2) {
      map.flyTo([coords[0], coords[1]], 8);
      return;
    }

    if (accommodations) {
      if (targetId) {
        const active = accommodations.find(item => item.id === targetId);
        if (active) {
          map.flyTo([active.latitude, active.longitude], 8);
        }
      } else {
        map.flyTo(map.getCenter(), 5); // zoom out
      }
    }
  }, [targetId, accommodations, coords, map]);

  return null; // No visual output
}
