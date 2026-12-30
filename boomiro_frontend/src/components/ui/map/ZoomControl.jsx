import Icon from '../icon';
import { LocationIcon, MapIcon, MaximizeIcon, MinusIcon, PlusIcon, SearchIcon } from '@/icons';
import { useEffect, useState } from 'react';
import { useMap } from 'react-leaflet';
import { Switch } from '../shadcn/switch';
import { SatelliteDishIcon } from 'lucide-react';
const LAYERS = {
  normal: 'https://www.google.cn/maps/vt?lyrs=m@189&gl=cn&x={x}&y={y}&z={z}',
  satellite: 'https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}',
};

export default function ZoomControl({ without, setIsSatellite, isSatellite }) {
  // const mapLayers = {
  //   normal: "https://www.google.cn/maps/vt?lyrs=m@189&gl=cn&x={x}&y={y}&z={z}",
  //   satellite: "https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}",
  //   hybrid: "https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}",
  //   terrain: "https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}",
  // };
  const map = useMap();
  const mapContainer = map.getContainer();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const handleZoomIn = () => map.zoomIn();
  const handleZoomOut = () => map.zoomOut();
  const handleCenter = () => {
    const currentParams = new URLSearchParams(window.location.search);

    // حذف پارامترهای مختصات
    currentParams.delete('ne_lat');
    currentParams.delete('ne_lng');
    currentParams.delete('sw_lat');
    currentParams.delete('sw_lng');

    const newUrl = `${window.location.pathname}?${currentParams.toString()}`;
    window.history.pushState({}, '', newUrl);

    // تنظیم مرکز نقشه
    map.setView([32.0, 53.0], 6);
  };

  const handleMyLocation = () => map.locate({ setView: true, maxZoom: 12 });

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      mapContainer.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
        setIsFullscreen(false);
      }
    }
  };

  const updateMapBoundsInUrl = (ne, sw) => {
    const currentParams = new URLSearchParams(window.location.search);
    const classValues = [];
    const looseValues = [];
    const keyValueParams = [];

    for (const [key, val] of currentParams.entries()) {
      if (/^class\[\d+\]$/.test(key)) {
        classValues.push(val);
      } else if (val === '') {
        looseValues.push(key);
      } else if (key !== 'ne_lat' && key !== 'ne_lng' && key !== 'sw_lat' && key !== 'sw_lng') {
        keyValueParams.push(`${key}=${val}`);
      }
    }

    keyValueParams.push(`ne_lat=${ne.lat}`);
    keyValueParams.push(`ne_lng=${ne.lng}`);
    keyValueParams.push(`sw_lat=${sw.lat}`);
    keyValueParams.push(`sw_lng=${sw.lng}`);

    const newParams = [
      ...keyValueParams,
      ...classValues.map((val, idx) => `class[${idx}]=${val}`),
      ...looseValues,
    ];

    const newUrl = `${window.location.pathname}?${newParams.join('&')}`;
    window.history.pushState({}, '', newUrl);
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  return (
    <>
      <div className="pointer-events-auto absolute right-2 bottom-6 z-[9999] flex flex-col items-center justify-center space-y-2">
        {/* دکمه تمام صفحه */}

        {/* سایر دکمه‌ها */}

        {/* <button
          onClick={handleMyLocation}
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white shadow-md hover:bg-gray-100"
          title="موقعیت من"
        >
          <Icon name={LocationIcon} sm />
        </button> */}
        {/* <button
          onClick={handleCenter}
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white shadow-md hover:bg-gray-100"
          title="نمایش کل ایران"
        >
          <Icon name={MapIcon} sm />
        </button> */}
        <button
          onClick={toggleFullscreen}
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white shadow-md hover:bg-gray-100"
          title={isFullscreen ? 'خروج از حالت تمام صفحه' : 'نمایش تمام صفحه'}
        >
          <Icon name={MaximizeIcon} sm />
        </button>
        <button
          onClick={() => setIsSatellite(prev => !prev)}
          className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-full bg-[#333] px-[4px] py-[8px] transition-all"
        >
          <div
            className={`flex h-8 w-8 transform items-center justify-center rounded-full transition-all duration-300 ${isSatellite ? '-translate-y-1 bg-white' : 'translate-y-0 bg-transparent'} `}
          >
            <SatelliteDishIcon
              className={`h-5 w-5 transition-colors duration-300 ${isSatellite ? 'text-black' : 'text-white'}`}
            />
          </div>

          <div
            className={`flex h-8 w-8 transform items-center justify-center rounded-full transition-all duration-300 ${!isSatellite ? '-translate-y-1 bg-white' : 'translate-y-0 bg-transparent'} `}
          >
            <Icon
              name={MapIcon}
              className={`h-5 w-5 transition-colors duration-300 ${!isSatellite ? 'icon-black' : 'icon-white'}`}
            />
          </div>
        </button>

        <div className="flex-center flex-col rounded-[32px] bg-white px-[4px] py-[8px]">
          <button
            onClick={handleZoomIn}
            className="border-b-input flex cursor-pointer items-center justify-center border-b text-lg font-bold"
            title="بزرگنمایی"
          >
            <Icon name={PlusIcon} sm />
          </button>
          <button
            onClick={handleZoomOut}
            className="flex cursor-pointer items-center justify-center text-lg font-bold"
            title="کوچک‌نمایی"
          >
            <Icon name={MinusIcon} sm />
          </button>
        </div>
      </div>
      {without === 'search-in-bounds' ? null : (
        <div className="absolute top-6 right-[40%] z-[9999] w-full">
          <button
            onClick={() => {
              const bounds = map.getBounds();
              const ne = bounds.getNorthEast();
              const sw = bounds.getSouthWest();

              const boundary = {
                ne: { lat: ne.lat, lng: ne.lng },
                sw: { lat: sw.lat, lng: sw.lng },
              };

              updateMapBoundsInUrl(boundary.ne, boundary.sw);
            }}
            className="flex h-8 w-auto cursor-pointer items-center justify-center rounded-full border border-dashed border-gray-400 bg-white px-3 shadow-2xl"
            title="جستجو در محدوده فعلی"
          >
            <p className="flex-center text-txt-500 gap-[6px] text-center text-[14px] font-[700]">
              جستجو در این محدوده
              <Icon name={SearchIcon} className="icon-txt-500" />
            </p>
          </button>
        </div>
      )}
    </>
  );
}
