'use client';

import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import axios from 'axios';
import L from 'leaflet';
import MapSyncWithTarget from './MapSyncWithTarget';

// const LAYERS = {
//   normal: 'https://www.google.cn/maps/vt?lyrs=m@189&gl=cn&x={x}&y={y}&z={z}',
//   satellite: 'https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}',
// };
const LAYERS = {
  normal: 'https://map.141.ir/styles/bright/{z}/{x}/{y}{r}.png',
  satellite: 'https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}',
};

const iranBounds = [
  [24.0, 44.0],
  [40.0, 64.0],
];
const customMarker = L.icon({
  iconUrl: '/assets/img/location.png', // path relative to /public
  iconSize: [40, 40], // standard Leaflet icon size
  iconAnchor: [12, 41], // point of the icon which will correspond to marker's location
  popupAnchor: [1, -34], // point from which the popup should open relative to the iconAnchor
  // shadowUrl: '/assets/img/marker-shadow.png', // optional, if you have it
  // shadowSize: [41, 41],
});

export default function LocationPicker({ coords }) {
  const defaultCenter = [35.6892, 51.389]; // Tehran
  const [position, setPosition] = useState(defaultCenter);
  const [address, setAddress] = useState('تهران، ایران');
  const [isSatellite, setIsSatellite] = useState(false);

  // const reverseGeocode = async (lat, lng) => {
  //   try {
  //     const res = await axios.get(
  //       `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=YOUR_GOOGLE_API_KEY&language=fa`,
  //     );
  //     if (res.data.results[0]) {
  //       setAddress(res.data.results[0].formatted_address);
  //     } else {
  //       setAddress('آدرس یافت نشد');
  //     }
  //   } catch (err) {
  //     console.error(err);
  //     setAddress('خطا در دریافت آدرس');
  //   }
  // };

  function MapClickHandler() {
    useMapEvents({
      click(e) {
        const { lat, lng } = e.latlng;
        setPosition([lat, lng]);
        // reverseGeocode(lat, lng);
      },
    });
    return null;
  }

  // ✅ هر وقت coords تغییر کرد مارکر هم بروزرسانی میشه
  useEffect(() => {
    if (coords && coords.length === 2) {
      setPosition(coords);
      // reverseGeocode(coords[0], coords[1]);
    }
  }, [coords]);

  return (
    <div className="h-[255px] rounded-[8px]">
      <MapContainer
        center={[35.6892, 51.389]}
        zoom={5}
        minZoom={5}
        maxZoom={18}
        style={{ height: '100%', width: '100%', borderRadius: '8px' }}
        maxBounds={iranBounds}
        className="z-0"
        zoomControl={false}
      >
        <TileLayer
          key={isSatellite ? 'satellite' : 'normal'} // 👈 Forces re-render
          url={isSatellite ? LAYERS.satellite : LAYERS.normal}
          attribution="© Google Maps"
        />
        <MapClickHandler />
        <Marker position={position} icon={customMarker} />
        <MapSyncWithTarget coords={coords} />
      </MapContainer>
    </div>
  );
}
