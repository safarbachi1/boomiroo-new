'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';

export default function ModernCarousel({
  children,
  header = null,
  action = null,
  dark = false,
  className = '',
  scrollStep = 320,
  endCard = null,
}) {
  const trackRef = useRef(null);
  const dragRef = useRef({ down: false, startX: 0, scrollLeft: 0 });
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = Math.max(el.scrollWidth - el.clientWidth, 0);
    // In RTL flex containers, browsers report scrollLeft as negative or descending from 0;
    // Math.abs handles Chromium/Firefox/Safari consistently.
    const pos = Math.abs(el.scrollLeft);
    setCanPrev(pos > 6);
    setCanNext(maxScroll > 6 && pos < maxScroll - 6);
  }, []);

  useEffect(() => {
    updateScrollState();
    const el = trackRef.current;
    if (!el) return;

    const onScroll = () => updateScrollState();
    el.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    const timer = window.setTimeout(updateScrollState, 350);

    return () => {
      el.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.clearTimeout(timer);
    };
  }, [updateScrollState, children]);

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

  const arrowSurface = dark
    ? 'bg-white/95 text-[#062122] shadow-[0_6px_18px_rgba(0,0,0,0.20)] hover:bg-white'
    : 'bg-[#F5F5F5]/95 text-[#1F2937] shadow-[0_6px_18px_rgba(15,23,42,0.14)] border border-[#E5E7EB] hover:bg-white';

  const endCardHeightClass = endCard?.heightClass || 'h-[168px]';
  const endCardWidthClass = endCard?.widthClass || 'w-[260px] sm:w-[274px]';

  return (
    <div className={`relative w-full ${className}`}>
      {/* Header Row */}
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div className="min-w-0 flex-1">{header}</div>
        {action ? <div className="flex shrink-0 items-center">{action}</div> : null}
      </div>

      {/* Card Row Wrapper — arrows sit in dedicated side gutters OUTSIDE the cards (never over images!) */}
      <div className="group/carousel relative md:px-12">
        {/* Right edge button (Previous in RTL) — outside card track */}
        <button
          type="button"
          onClick={() => scrollByDir(1)}
          disabled={!canPrev}
          aria-label="قبلی"
          className={`pointer-events-none absolute top-1/2 right-0.5 z-20 hidden h-[38px] w-[38px] -translate-y-1/2 translate-x-3 items-center justify-center rounded-full opacity-0 transition-all duration-200 ease-out md:inline-flex ${arrowSurface} ${
            canPrev
              ? 'cursor-pointer group-hover/carousel:pointer-events-auto group-hover/carousel:translate-x-0 group-hover/carousel:opacity-100'
              : 'cursor-not-allowed group-hover/carousel:translate-x-0 group-hover/carousel:opacity-40'
          }`}
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {/* Left edge button (Next in RTL) — outside card track */}
        <button
          type="button"
          onClick={() => scrollByDir(-1)}
          disabled={!canNext}
          aria-label="بعدی"
          className={`pointer-events-none absolute top-1/2 left-0.5 z-20 hidden h-[38px] w-[38px] -translate-y-1/2 -translate-x-3 items-center justify-center rounded-full opacity-0 transition-all duration-200 ease-out md:inline-flex ${arrowSurface} ${
            canNext
              ? 'cursor-pointer group-hover/carousel:pointer-events-auto group-hover/carousel:translate-x-0 group-hover/carousel:opacity-100'
              : 'cursor-not-allowed group-hover/carousel:translate-x-0 group-hover/carousel:opacity-40'
          }`}
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        {/* Scrollable Track */}
        <div
          ref={trackRef}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={stopDrag}
          onMouseLeave={stopDrag}
          className="modern-h-scroll flex cursor-grab flex-nowrap items-stretch gap-3.5 overflow-x-auto pb-1.5 active:cursor-grabbing"
          style={{ scrollSnapType: 'x mandatory', scrollbarWidth: 'none' }}
        >
          {children}

          {/* Special End-of-Carousel Card (blurred image + centered title + golden pill CTA) */}
          {endCard ? (
            <Link
              href={endCard.href || '/accommodations'}
              className={`group/end relative shrink-0 snap-start self-start overflow-hidden rounded-3xl shadow-sm transition-transform duration-200 hover:-translate-y-0.5 ${endCardWidthClass} ${endCardHeightClass}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={endCard.image || '/assets/img/hero/hero-1.jpg'}
                alt={endCard.title || 'مشاهده همه'}
                loading="lazy"
                className="h-full w-full scale-110 object-cover blur-[3px] transition-transform duration-500 group-hover/end:scale-115"
              />
              <div className="absolute inset-0 bg-[#062122]/55 transition-colors duration-200 group-hover/end:bg-[#062122]/45" />
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-4 text-center">
                <h3 className="text-base font-black text-white drop-shadow-sm sm:text-lg">
                  {endCard.title}
                </h3>
                <span className="inline-flex h-[36px] items-center gap-1.5 rounded-full bg-[#F0B849] px-4 text-xs font-black text-[#062122] shadow-md transition group-hover/end:brightness-95">
                  <span>{endCard.buttonLabel || 'مشاهده همه'}</span>
                  <ArrowLeft className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  );
}
