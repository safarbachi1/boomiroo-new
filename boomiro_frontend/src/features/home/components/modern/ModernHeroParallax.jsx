'use client';

import { useEffect, useRef, useState } from 'react';

export default function ModernHeroParallax({ imageSrc, children }) {
  const bgRef = useRef(null);
  const [searchFocused, setSearchFocused] = useState(false);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const y = window.scrollY || 0;
      if (bgRef.current) {
        // Pure GPU-composited gentle parallax (0.15x scroll speed) — zero React re-renders!
        const shift = Math.min(y * 0.15, 100);
        bgRef.current.style.transform = `translate3d(0, -${shift.toFixed(1)}px, 0)`;
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      onFocusCapture={() => setSearchFocused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setSearchFocused(false);
        }
      }}
      className={`sticky top-0 w-full bg-[#0A3433] pt-24 pb-14 sm:pt-28 sm:pb-16 ${
        searchFocused ? 'z-[25]' : 'z-[5]'
      }`}
    >
      {/* Background image layer (oversized slightly so no edge gap during parallax/sheet overlap) */}
      <div className="pointer-events-none absolute inset-x-0 top-0 -bottom-10 z-0 overflow-hidden">
        <div
          ref={bgRef}
          className="h-[124%] w-full will-change-transform"
          style={{ transform: 'translate3d(0, 0, 0)' }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageSrc}
            alt=""
            aria-hidden="true"
            fetchPriority="high"
            className="h-full w-full object-cover object-center opacity-85"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-[#062122]/75 via-[#0F3D3E]/30 to-[#062122]/85" />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(600px circle at 20% 25%, rgba(240,184,73,0.22), transparent 65%), radial-gradient(500px circle at 82% 72%, rgba(21,157,155,0.28), transparent 60%)',
          }}
        />
      </div>

      {/* Foreground content stays crisp and anchored while the rounded sheet glides smoothly over it */}
      <div className="relative z-10 mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
        {children}
      </div>
    </section>
  );
}
