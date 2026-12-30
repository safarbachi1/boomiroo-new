'use client';

import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function ModernCarousel({
  children,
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
    ? 'bg-white/10 hover:bg-white/25 text-white border border-white/20'
    : 'bg-white hover:bg-[#E6F4F1] text-[#0F3D3E] border border-[#E7E5E4] shadow-sm';

  return (
    <div className={`relative w-full ${className}`}>
      <div className="mb-3 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => scrollByDir(1)}
          aria-label="قبلی"
          className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-105 ${btnCls}`}
        >
          <ChevronRight className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => scrollByDir(-1)}
          aria-label="بعدی"
          className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-105 ${btnCls}`}
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
      </div>

      <div
        ref={trackRef}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={stopDrag}
        onMouseLeave={stopDrag}
        className="modern-h-scroll flex cursor-grab flex-nowrap gap-4 overflow-x-auto pb-2 active:cursor-grabbing"
        style={{ scrollSnapType: 'x mandatory', scrollbarWidth: 'none' }}
      >
        {children}
      </div>
    </div>
  );
}
