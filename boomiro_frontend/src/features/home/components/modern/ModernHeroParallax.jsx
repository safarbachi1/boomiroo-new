'use client';

import { useEffect, useRef, useState } from 'react';

export default function ModernHeroParallax({ imageSrc, children }) {
  const sectionRef = useRef(null);
  const bgRef = useRef(null);
  const fgRef = useRef(null);
  const [belowSheet, setBelowSheet] = useState(false);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const y = window.scrollY || 0;
      const sectionH = sectionRef.current?.offsetHeight || 440;

      // Subtle parallax on the background image (keeps hero calm & anchored like Jajiga)
      if (bgRef.current) {
        const bgShift = Math.min(y * 0.18, sectionH * 0.25);
        bgRef.current.style.transform = `translate3d(0, -${bgShift.toFixed(1)}px, 0)`;
      }

      // Gentle upward settle + subtle fade on hero foreground as the sheet slides up over it
      if (fgRef.current) {
        const fgShift = Math.min(y * 0.08, 42);
        const fade = Math.max(1 - y / (sectionH * 1.15), 0.35);
        fgRef.current.style.transform = `translate3d(0, -${fgShift.toFixed(1)}px, 0)`;
        fgRef.current.style.opacity = String(fade.toFixed(3));
      }

      // Keep hero above the sliding sheet only at the very top so Searchbar dropdowns never clip;
      // drop beneath the sheet once the user begins scrolling so the rounded sheet glides cleanly over it.
      setBelowSheet(y > 24);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`sticky top-0 w-full bg-[#0A3433] pt-24 pb-14 sm:pt-28 sm:pb-16 ${
        belowSheet ? 'z-[5]' : 'z-[25]'
      }`}
    >
      {/* Background image layer (slightly taller for rounded sliding sheet overlap) */}
      <div className="pointer-events-none absolute inset-x-0 top-0 -bottom-8 z-0 overflow-hidden">
        <div
          ref={bgRef}
          className="h-[118%] w-full will-change-transform"
          style={{ transform: 'translate3d(0, 0, 0)' }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageSrc}
            alt=""
            aria-hidden="true"
            fetchPriority="high"
            className="modern-ken-burns h-full w-full object-cover object-center opacity-85"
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

      {/* Foreground content */}
      <div
        ref={fgRef}
        className="relative z-10 mx-auto max-w-5xl px-4 text-center will-change-transform sm:px-6 lg:px-8"
      >
        {children}
      </div>
    </section>
  );
}
