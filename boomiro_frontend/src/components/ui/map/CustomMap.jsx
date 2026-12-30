'use client';

import { useEffect, useState } from 'react';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import L from 'leaflet';
import Image from 'next/image';

import { usePublicStore } from '@/app/store/publicStore';
import ZoomControl from './ZoomControl';
import ResizeMapOnShow from './ResizeMapOnShow';
import ZoomWatcher from './ZoomWatcher';
import UpdateScrollZoom from './UpdateScrollZoom';
import MapSyncWithTarget from './MapSyncWithTarget';
import { useRouter } from 'next/navigation';

// const markerIcon = require(" /assets/img/location.png");
// const shadowUrl = require("leaflet/dist/images/marker-shadow.png");

const iranBounds = [
  [24.0, 44.0],
  [40.0, 64.0],
];
// const LAYERS = {
//   normal: 'https://www.google.cn/maps/vt?lyrs=m@189&gl=cn&x={x}&y={y}&z={z}',
//   satellite: 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
// };
const LAYERS = {
  normal: 'https://map.141.ir/styles/bright/{z}/{x}/{y}{r}.png',
  satellite: 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
};



function CustomMap({ initialAccommodations, shouldResize }) {
  const router = useRouter();
  const [isMobile, setIsMobile] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(6);
  const [scrollZoomEnabled, setScrollZoomEnabled] = useState(false);
  const [isSatellite, setIsSatellite] = useState(false);
  const targetCardId = usePublicStore(state => state.targetCardId);
  const mapAccommodations = usePublicStore(state => state.mapAccommodations);
  const setMapAccommodations = usePublicStore(state => state.setMapAccommodations);

  const [layerUrl, setLayerUrl] = useState(
    'https://www.google.cn/maps/vt?lyrs=m@189&gl=cn&x={x}&y={y}&z={z}',
  );

  const mapLayers = {
    normal: 'https://www.google.cn/maps/vt?lyrs=m@189&gl=cn&x={x}&y={y}&z={z}',
    satellite: 'https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}',
    hybrid: 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
    terrain: 'https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}',
  };

  // const customClusterIcon = (cluster) => {
  //   const count = cluster.getChildCount();

  //   return L.divIcon({
  //     html: `
  //       <div class="custom-cluster">
  //       </div>
  //     `,
  //     className: "custom-cluster-wrapper", // Avoid default styles
  //     iconSize: [40, 40],
  //   });
  // };

  useEffect(() => {
    const handleResize = () => {
      const isLargeScreen = window.matchMedia('(min-width: 1024px)').matches;
      setScrollZoomEnabled(isLargeScreen);
      setIsMobile(!isLargeScreen);
    };

    handleResize(); // Initial check
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    setMapAccommodations(initialAccommodations);
  }, [initialAccommodations]);

  return (
    <div className="relative h-full w-full">
      <div className="h-full w-full">
        <MapContainer
          center={[35.6892, 51.389]}
          zoom={5}
          minZoom={5}
          maxZoom={18}
          scrollWheelZoom={!isMobile}
          dragging={!isMobile}
          style={{ height: '100%', width: '100%' }}
          maxBounds={iranBounds}
          maxBoundsViscosity={1.0}
          className="z-0"
          zoomControl={false}
        >
          <TileLayer
            attribution="© Google Maps"
            key={isSatellite ? 'satellite' : 'normal'} // 👈 Forces re-render
            url={isSatellite ? LAYERS.satellite : LAYERS.normal}
          />
          {mapAccommodations?.length
            ? mapAccommodations.map((item, index) => {
                const isActive = item.id === targetCardId;

                const customDivIcon = L.divIcon({
                  className: '', // prevent default Leaflet styles
                  html: `
        <div class="custom-marker ${isActive ? 'marker-highlighted marker-zoomed' : 'marker-unzoomed'} border border-input" style="max-width: 150px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
      ${`<div class="items-center justify-center gap-[2px] flex"> <span style="font-size: 11px;">${Number(item.final_price).toLocaleString('fa-IR') || 0}</span>
             <span class="flex items-center gap-1"> 
               <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none">
                 <path d="M12.0003 17.275L7.85033 19.775C7.667 19.8916 7.47533 19.9416 7.27533 19.9249C7.07533 19.9083 6.90033 19.8416 6.75033 19.725C6.60033 19.6083 6.48366 19.4626 6.40033 19.288C6.317 19.1133 6.30033 18.9173 6.35033 18.7L7.45033 13.975L3.77533 10.8C3.60866 10.65 3.50466 10.479 3.46333 10.287C3.422 10.095 3.43433 9.90762 3.50033 9.72495C3.56633 9.54228 3.66633 9.39228 3.80033 9.27495C3.93433 9.15762 4.11766 9.08262 4.35033 9.04995L9.20033 8.62495L11.0753 4.17495C11.1587 3.97495 11.288 3.82495 11.4633 3.72495C11.6387 3.62495 11.8177 3.57495 12.0003 3.57495C12.183 3.57495 12.362 3.62495 12.5373 3.72495C12.7127 3.82495 12.842 3.97495 12.9253 4.17495L14.8003 8.62495L19.6503 9.04995C19.8837 9.08328 20.067 9.15828 20.2003 9.27495C20.3337 9.39162 20.4337 9.54162 20.5003 9.72495C20.567 9.90829 20.5797 10.096 20.5383 10.288C20.497 10.48 20.3927 10.6506 20.2253 10.8L16.5503 13.975L17.6503 18.7C17.7003 18.9166 17.6837 19.1126 17.6003 19.288C17.517 19.4633 17.4003 19.609 17.2503 19.725C17.1003 19.841 16.9253 19.9076 16.7253 19.9249C16.5253 19.9423 16.3337 19.8923 16.1503 19.775L12.0003 17.275Z" fill="#FFA200"/>
               </svg>
               <span style="font-size: 11px;">${item.rate}</span>
             </span></div>`}
    </div>
  `,
                  iconAnchor: [12, 18],
                });

                return (
                  <Marker
                    key={index}
                    position={[item.latitude, item.longitude]}
                    icon={customDivIcon}
                    eventHandlers={{
                      mouseover: e => e.target.setZIndexOffset(1000),
                      mouseout: e => e.target.setZIndexOffset(isActive ? 500 : 0),
                    }}
                  >
                    <Popup className="w-full min-w-[250px] border border-[#E9EFF4] rounded-[8px]">
                      <div
                        className="flex-center h-full w-full cursor-pointer gap-[5px] rounded-[8px] bg-white"
                        onClick={() => {
                          router.prefetch(`/accommodations/${item.id}`);
                          router.push(`/accommodations/${item.id}`);
                        }}
                      >
                        <div className="h-[46px] w-[40%] rounded-[4px]">
                          <Image
                            src={item?.main_image || '/assets/img/sample/sample-popup.png'}
                            alt="popup image"
                            height={46}
                            width={75}
                            className="h-full w-full rounded-[4px] object-cover"
                          />
                        </div>
                        <div className="flex w-[60%] flex-col items-center gap-[4px]">
                          <p className="!m-0 text-right text-[10px] text-[#353535]">{item.name}</p>
                          <p className="!m-0 text-right text-[10px] text-[#353535]">
                            {item?.type === 'ecolodge' ? `${item?.rooms?.length} خوابه` : null}.
                            {item?.area || '200 '} متر.ظرفیت {item?.standard_capacity || '2'}{' '}
                            نفر{' '}
                          </p>
                          <p className="!m-0 text-right text-[10px] text-[#353535]">
                            قیمت از شبی {Number(item?.price).toLocaleString('fa-IR')} تومان
                          </p>
                        </div>
                      </div>
                    </Popup>
                  </Marker>
                );
              })
            : null}
          <MapSyncWithTarget targetId={targetCardId} accommodations={mapAccommodations} />
          <ZoomControl setIsSatellite={setIsSatellite} isSatellite={isSatellite} />
          <ZoomWatcher onZoomChange={setZoomLevel} />
          <UpdateScrollZoom enabled={scrollZoomEnabled} /> {/* Add this line */}
          <ResizeMapOnShow active={shouldResize} />
        </MapContainer>
      </div>
    </div>
  );
}

export default CustomMap;
