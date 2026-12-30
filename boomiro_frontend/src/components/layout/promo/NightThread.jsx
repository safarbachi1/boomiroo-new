'use client';

import { motion, useScroll, useSpring, useTransform } from 'motion/react';

/**
 * نخِ شب — امضای صفحه.
 *
 * یک خط عمودی روی لبه‌ی راست که همزمان دو چیز است:
 *   ۱. نوار پیشرفت اسکرول
 *   ۲. گذرِ خودِ شب — رنگش از کهربایی غروب به لاجوردی نیمه‌شب و طلایی سپیده می‌رود
 * چون کل روایت صفحه «یک شب» است، پیشرفت خواندن و گذر شب یک چیزند.
 */
function NightThread() {
  const { scrollYProgress } = useScroll();

  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  const glowColor = useTransform(
    scrollYProgress,
    [0, 0.35, 0.72, 1],
    ['#FFA200', '#159D9B', '#0E6E6D', '#FFA200'],
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 right-0 z-40 hidden h-full w-[2px] bg-black/[0.06] lg:block"
    >
      <motion.div
        className="h-full w-full origin-top"
        style={{ scaleY: progress, backgroundColor: glowColor }}
      />
      <motion.div
        // به سمت داخل صفحه بیرون می‌زند، نه لبه‌ی راست — وگرنه اسکرول افقی می‌سازد
        className="absolute left-[-3px] h-[8px] w-[8px] rounded-full"
        style={{
          top: useTransform(progress, value => `calc(${value * 100}% - 4px)`),
          backgroundColor: glowColor,
          boxShadow: '0 0 12px 2px currentColor',
        }}
      />
    </div>
  );
}

export default NightThread;
