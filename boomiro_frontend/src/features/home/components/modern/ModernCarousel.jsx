'use client';

import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function ModernCarousel({
  children,
  header = null,
  action = null,
  dark = false,
  className = '',
  scrollStep = 320,
}) {
  const trackRef = useRef(null);
  const dragRef = useRef({ down: false, startX: 0, scrollLeft: 0 });

  const scrollByDir = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * scrollStep, behavior: 'smooth' });
  };

  const onMouseDown = (e) => {
    if (e.target.closest('a,button,input,select')) return;
    const el = trackRef.current;
    if (!el) return;
    dragRef.current = {
      down: true,
      startX: e.pageX - el.offsetLeft,
      scrollLeft: el.scrollLeft,
    };
  };

  const onMouseMove = (e) => {
    if (!dragRef.current.down) return;
    const el = trackRef.current;
    if (!el) return;
    e.preventDefault();
    const x = e.pageX - el.offsetLeft;
    el.scrollLeft = dragRef.current.scrollLeft - (x - dragRef.current.startX) * 1.25;
  };

  const stopDrag = () => {
    dragRef.current.down = false;
  };

  const btnCls = dark
    ? 'bg-white/15 hover:bg-white/25 text-white border border-white/25'
    : 'bg-white hover:bg-[#E6F4F1] text-[#0F3D3E] border border-[#E7E5E4] shadow-sm';

  return (
    <div className={`relative w-full ${className}`}>
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div className="min-w-0 flex-1">{header}</div>
        <div className="flex shrink-0 items-center gap-2">
          {action}
          <button
            type="button"
            onClick={() => scrollByDir(1)}
            aria-label="قبلی"
            className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-105 ${btnCls}`}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByDir(-1)}
            aria-label="بعدی"
            className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-105 ${btnCls}`}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={stopDrag}
        onMouseLeave={stopDrag}
        className="modern-h-scroll flex cursor-grab flex-nowrap gap-3.5 overflow-x-auto pb-1.5 active:cursor-grabbing"
        style={{ scrollSnapType: 'x mandatory', scrollbarWidth: 'none' }}
      >
        {children}
      </div>
    </div>
  );
}
