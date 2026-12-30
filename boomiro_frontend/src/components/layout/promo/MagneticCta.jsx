'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';

/**
 * تنها دکمه‌ی تبدیلِ صفحه.
 *
 * مغناطیسی است: هنگام نزدیک شدن نشانگر، کمی به سمتش کشیده می‌شود. این تزیین نیست —
 * تنها جایی از صفحه است که به حرکتِ خودِ کاربر پاسخ می‌دهد، پس دست به سمتش می‌رود.
 * روی لمس و در حالت reduced-motion غیرفعال است.
 */
function MagneticCta({ href, children, className = '', tone = 'solid' }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 220, damping: 18 });
  const springY = useSpring(y, { stiffness: 220, damping: 18 });

  const handleMove = event => {
    if (reduce || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const offsetX = event.clientX - (rect.left + rect.width / 2);
    const offsetY = event.clientY - (rect.top + rect.height / 2);
    x.set(offsetX * 0.22);
    y.set(offsetY * 0.32);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  const skins = {
    solid: 'bg-[#159D9B] text-white hover:bg-[#0E6E6D]',
    outline: 'border border-[#159D9B]/35 text-[#0E2B27] hover:border-[#159D9B]',
    // برای نشستن روی زمینه‌ی سبزِ پررنگ (پرده‌ی سپیده) — پیل سفید با متنِ سبز
    invert: 'bg-white text-[#0E6E6D] hover:bg-[#F2FAF8]',
  };
  const skin = skins[tone] ?? skins.solid;

  return (
    <motion.div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={reset}
      style={{ x: springX, y: springY }}
      className="inline-block"
    >
      <Link
        href={href}
        className={`group relative flex h-[58px] items-center gap-[10px] overflow-hidden rounded-full px-[34px] text-[15px] font-[700] transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#0E6E6D] focus-visible:ring-offset-2 focus-visible:ring-offset-white focus-visible:outline-none ${skin} ${className}`}
      >
        {children}
        <span
          aria-hidden="true"
          className="transition-transform duration-300 group-hover:-translate-x-[5px] motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
        >
          ←
        </span>
      </Link>
    </motion.div>
  );
}

export default MagneticCta;
