'use client';

import { useMemo, useState } from 'react';
import { Circle, MapContainer, Rectangle, TileLayer, useMap } from 'react-leaflet';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../shadcn/select';
import ZoomControl from './ZoomControl';
import { Switch } from '../shadcn/switch';

const innerBounds = [
  [49.505, -2.09],
  [53.505, 2.09],
];
const outerBounds = [
  [50.505, -29.09],
  [52.505, 29.09],
];
// const LAYERS = {
//   normal: 'https://www.google.cn/maps/vt?lyrs=m@189&gl=cn&x={x}&y={y}&z={z}',
//   satellite: 'https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}',
// };
const LAYERS = {
  normal: 'https://map.141.ir/styles/bright/{z}/{x}/{y}{r}.png',
  satellite: 'https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}',
};
export default function AccomSingleMap({ lat, lng }) {
  const [isSatellite, setIsSatellite] = useState(false);
  // const [layerUrl, setLayerUrl] = useState(
  //   "https://www.google.cn/maps/vt?lyrs=m@189&gl=cn&x={x}&y={y}&z={z}",
  // );

  // const mapLayers = {
  //   normal: "https://www.google.cn/maps/vt?lyrs=m@189&gl=cn&x={x}&y={y}&z={z}",
  //   satellite: "https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}",
  //   hybrid: "https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}",
  //   terrain: "https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}",
  // };

  return (
    <div className="relative h-full w-full">
      <div className="h-full w-full">
        <MapContainer
          center={[lat, lng]}
          zoom={12}
          minZoom={10}
          maxZoom={18}
          bounds={outerBounds}
          zoomControl={false}
          maxBoundsViscosity={1.0}
          scrollWheelZoom={true}
          style={{
            height: '300px',
            width: '100%',
            borderRadius: '12px',
            zIndex: '0',
          }}
        >
          <TileLayer
            key={isSatellite ? 'satellite' : 'normal'} // 👈 Forces re-render
            attribution="Google Maps"
            url={isSatellite ? LAYERS.satellite : LAYERS.normal}
          />
          <Circle center={[lat, lng]} radius={3000} />
          <ZoomControl
            without="search-in-bounds"
            setIsSatellite={setIsSatellite}
            isSatellite={isSatellite}
          />
        </MapContainer>
      </div>
      {/* <Select
          onValueChange={(value) => setLayerUrl(mapLayers[value])}
          defaultValue="normal"
        >
          <SelectTrigger className="m-1 w-[150px] rounded-[2px] border-[0px] bg-white p-[12px] px-2 py-1 text-sm">
            <SelectValue placeholder="انتخاب نوع نقشه" />
          </SelectTrigger>
          <SelectContent className="w-full min-w-[170px] px-[10px]">
            <SelectItem value="normal">نقشه معمولی</SelectItem>
            <SelectItem value="satellite">ماهواره‌ای</SelectItem>
            <SelectItem value="hybrid">ترکیبی</SelectItem>
            <SelectItem value="terrain">توپوگرافی</SelectItem>
          </SelectContent>
        </Select> */}
    </div>
  );
}
