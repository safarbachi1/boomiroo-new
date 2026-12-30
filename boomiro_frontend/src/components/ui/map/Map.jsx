'use client';

import { useRouter } from 'next/navigation';
import province from '@/data/province.json';
import MapSea from './MapSea';
import { useEffect, useState } from 'react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../shadcn/tooltip';
import { usePublicStore } from '@/app/store/publicStore';
import { DotsLoading, SpinLoading } from '../loading';
import { getProvinceStats } from '@/lib/server/actions/general';

const Map = () => {
  const [highlightedProvince, setHighlightedProvince] = useState(null);
  const [stats, setStats] = useState([]);
  const [provincesWithStats, setProvincesWithStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const handleProvinceClick = provinceId => {
    window.localStorage.setItem('banner_province_id', provinceId);
    window.location.href = `/accommodations?province=${provinceId}`;
  };
  const fetchStats = async () => {
    setLoading(true);
    try {
      const { statRes, statErr } = await getProvinceStats();
      if (statRes) {
        setStats(statRes);
      }
    } catch (error) {
      // خطا در حالت silent مدیریت می‌شود
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!stats?.length) return;

    const merged = province.map(item => {
      const stat = stats.find(s => s.name === item.province);
      return {
        ...item,
        accommodations_count: stat?.accommodations_count || 0,
        tours_count: stat?.tours_count || 0,
      };
    });

    setProvincesWithStats(merged);
  }, [stats]);

  useEffect(() => {
    fetchStats();
    window.localStorage.removeItem('banner_province_id');
  }, []);
  const svgs = loading ? province : provincesWithStats;

  return (
    <div className="iran-map-container">
      <TooltipProvider>
        <svg
          height="100%"
          className=""
          version="1.1"
          width="100%"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 700 600"
          preserveAspectRatio="xMinYMin"
        >
          {svgs.map((provinceItem, index) => (
            <g key={index}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <path
                    id={provinceItem.province}
                    className={`${highlightedProvince === provinceItem.province ? 'highlight' : ''} cursor-pointer`}
                    stroke="#9d9d9d"
                    d={provinceItem.d}
                    style={{
                      overflow: 'hidden',
                      position: 'relative',
                      left: '-0.6px',
                    }}
                    onMouseEnter={() => setHighlightedProvince(provinceItem.province)}
                    onMouseLeave={() => setHighlightedProvince(null)}
                    onClick={() => handleProvinceClick(provinceItem.id)}
                  />
                </TooltipTrigger>
                <TooltipContent side="top" className="text-xs">
                  <div className="flex-center gap-[10px] text-center text-nowrap">
                    <div>اقامتگاه‌ها: {provinceItem.accommodations_count}</div>
                    <div>تور‌ها: {provinceItem.tours_count}</div>
                  </div>
                </TooltipContent>
              </Tooltip>
            </g>
          ))}
          {svgs.map((provinceItem, index) => {
            return (
              <text
                key={index}
                className={highlightedProvince === provinceItem.province ? 'highlight' : ''}
                x={provinceItem.labelX || 10}
                y={provinceItem.labelY || 20}
                fontSize={`${provinceItem.province === 'چهارمحال و بختیاری' || provinceItem.province === 'کهگیلویه' ? '8' : '10'}`}
                fontWeight="500"
                pointerEvents="none"
                style={{ userSelect: 'none', zIndex: '10' }}
                transform={provinceItem.transform ? provinceItem.transform : ''}
              >
                {provinceItem.province}
              </text>
            );
          })}
          <MapSea />
        </svg>
      </TooltipProvider>
    </div>
  );
};

export default Map;
