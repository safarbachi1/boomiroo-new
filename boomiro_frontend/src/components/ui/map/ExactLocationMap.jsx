'use client';

import { useEffect } from 'react';
import { Marker, TileLayer, MapContainer, useMap } from 'react-leaflet';
import L from 'leaflet';
import ResizeMapOnShow from './ResizeMapOnShow';

// Exact same layers as accommodations landing CustomMap / AccomSingleMap
const LAYERS = {
  normal: 'https://map.141.ir/styles/bright/{z}/{x}/{y}{r}.png',
  satellite: 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
};

const pinIcon = L.divIcon({
  className: '',
  iconSize: [28, 36],
  iconAnchor: [14, 34],
  html: `<div style="width:28px;height:36px;display:flex;align-items:flex-end;justify-content:center">
    <svg width="28" height="36" viewBox="0 0 28 36" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M14 0C6.82 0 1 5.82 1 13c0 9.1 13 23 13 23s13-13.9 13-23C27 5.82 21.18 0 14 0z" fill="#E0702A"/>
      <circle cx="14" cy="13" r="5.2" fill="#fff"/>
    </svg>
  </div>`,
});

function CompactMapControls({ lat, lng }) {
  const map = useMap();

  useEffect(() => {
    const timers = [50, 200, 500].map(ms =>
      setTimeout(() => {
        map.invalidateSize();
        map.setView([lat, lng], map.getZoom(), { animate: false });
      }, ms),
    );
    return () => timers.forEach(clearTimeout);
  }, [map, lat, lng]);

  return (
    <>
      <div className="pointer-events-auto absolute top-3 right-3 z-[500] overflow-hidden rounded-[10px] bg-white shadow-[0_2px_10px_rgba(31,42,55,0.12)]">
        <button
          type="button"
          onClick={() => map.zoomIn()}
          className="flex h-[30px] w-[30px] cursor-pointer items-center justify-center border-b border-[#EEF1F6] text-[18px] leading-none text-[#1F2A37]"
          title="بزرگنمایی"
        >
          +
        </button>
        <button
          type="button"
          onClick={() => map.zoomOut()}
          className="flex h-[30px] w-[30px] cursor-pointer items-center justify-center text-[18px] leading-none text-[#1F2A37]"
          title="کوچک‌نمایی"
        >
          −
        </button>
      </div>

      <button
        type="button"
        onClick={() => map.setView([lat, lng], 15)}
        className="pointer-events-auto absolute bottom-3 left-3 z-[500] flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-full bg-white shadow-[0_2px_10px_rgba(31,42,55,0.12)]"
        title="بازگشت به موقعیت اقامتگاه"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
          <circle cx="8" cy="8" r="2.2" fill="#1F2A37" />
          <circle cx="8" cy="8" r="5.2" stroke="#1F2A37" strokeWidth="1.4" />
          <path
            d="M8 1.2v1.8M8 13v1.8M1.2 8h1.8M13 8h1.8"
            stroke="#1F2A37"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </>
  );
}

export default function ExactLocationMap({ lat, lng }) {
  return (
    <div className="relative h-full w-full">
      <MapContainer
        center={[lat, lng]}
        zoom={15}
        minZoom={10}
        maxZoom={18}
        scrollWheelZoom
        zoomControl={false}
        style={{
          height: '280px',
          width: '100%',
          borderRadius: '18px',
          zIndex: 0,
        }}
        className="z-0 !h-full"
      >
        <TileLayer
          key="normal"
          attribution="© OpenMapTiles"
          url={LAYERS.normal}
        />
        <Marker position={[lat, lng]} icon={pinIcon} />
        <ResizeMapOnShow active />
        <CompactMapControls lat={lat} lng={lng} />
      </MapContainer>
    </div>
  );
}
