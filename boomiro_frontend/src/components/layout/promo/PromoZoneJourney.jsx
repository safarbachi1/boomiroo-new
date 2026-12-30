'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { zones } from '@/features/promo/data';

/**
 * پرده‌ی چهارم — چهار اقلیم.
 *
 * تصویرِ هر اقلیم یک عکسِ واقعیِ مربعی است (نه یک نشانِ شفافِ کوچک)، پس اینجا
 * مثل قابِ عکس نشسته — یک کارتِ بزرگِ گردگوشه با سایه — نه مدالِ شناور با هاله‌ی
 * رنگی که برای آیکون معنا داشت، نه برای عکس. رنگِ هر اقلیم روی یک برچسبِ کوچکِ
 * گوشه‌ی عکس نشسته، مثل مهرِ گذرنامه.
 */
function PromoZoneJourney() {
  const reduce = useReducedMotion();
  const containerRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  // رنگ باید با پنلِ دیده‌شده هم‌قدم باشد: نقطه‌ی ثبات، وسطِ بازه‌ی هر اقلیم است.
  const size = 1 / zones.length;
  const colorStops = [0, ...zones.map((_, index) => index * size + size / 2), 1];
  const colorValues = [zones[0].bg, ...zones.map(zone => zone.bg), zones[zones.length - 1].bg];
  const background = useTransform(scrollYProgress, colorStops, colorValues);

  // در حالت reduced-motion اسکرول‌جکینگ اصلاً اجرا نمی‌شود — به‌جای آن هر
  // چهار اقلیم به‌صورت لیست ساده و ایستا نمایش داده می‌شوند.
  if (reduce) {
    return (
      <section className="bg-white py-[64px]">
        <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-[48px] px-[20px] md:px-[40px]">
          <p className="text-[12.5px] font-[600] tracking-[0.14em] text-[#8A9694]">
            و این خانه می‌تواند هرجایی باشد
          </p>
          {zones.map(zone => (
            <div
              key={zone.slug}
              style={{ backgroundColor: zone.bg }}
              className="flex flex-col items-start gap-[22px] rounded-[20px] p-[18px] md:flex-row-reverse md:items-stretch md:gap-[36px] md:p-[22px]"
            >
              <div className="relative aspect-square w-full shrink-0 overflow-hidden rounded-[14px] md:w-[280px]">
                <Image
                  src={zone.image}
                  alt={zone.name}
                  fill
                  sizes="(max-width: 767px) 90vw, 280px"
                  className="object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col justify-center">
                <ZoneStamp zone={zone} />
                <h3 className="mt-[10px] text-right text-[27px] font-[800] text-[#0E2B27] md:text-[36px]">
                  {zone.name}
                </h3>
                <p className="mt-[10px] max-w-[420px] text-right text-[14px] leading-[1.9] text-[#4E5F5C]">
                  {zone.line}
                </p>
                <ZoneFacts zone={zone} />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <motion.section
      ref={containerRef}
      style={{ height: `${zones.length * 100}svh`, backgroundColor: background }}
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="mx-auto flex h-full w-full max-w-[1180px] flex-col justify-center gap-[20px] px-[20px] pt-[74px] pb-[26px] md:gap-[30px] md:px-[40px] md:pt-[92px] md:pb-[48px]">
          <p className="shrink-0 text-[11.5px] font-[600] tracking-[0.14em] text-[#8A9694] md:text-[12.5px]">
            و این خانه می‌تواند هرجایی باشد
          </p>

          <div className="relative min-h-0 flex-1">
            {zones.map((zone, index) => (
              <ZonePanel
                key={zone.slug}
                zone={zone}
                index={index}
                total={zones.length}
                progress={scrollYProgress}
              />
            ))}
          </div>

          <div className="flex shrink-0 gap-[6px] md:gap-[8px]">
            {zones.map((zone, index) => (
              <ZoneTick
                key={zone.slug}
                zone={zone}
                index={index}
                total={zones.length}
                progress={scrollYProgress}
              />
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  );
}

const rangeFor = (index, total) => {
  const size = 1 / total;
  return [index * size, index * size + size];
};

/** برچسبِ گوشه‌ی عکس — نقطه‌ی رنگیِ اقلیم + عنوانِ کوتاه، مثل مهرِ گذرنامه */
function ZoneStamp({ zone }) {
  return (
    <span
      className="inline-flex w-fit items-center gap-[7px] rounded-full bg-white px-[12px] py-[6px] text-[11.5px] font-[700] shadow-[0_4px_14px_-6px_rgba(14,43,39,0.35)] md:text-[12.5px]"
      style={{ color: zone.accent }}
    >
      <span
        aria-hidden="true"
        className="h-[6px] w-[6px] shrink-0 rounded-full"
        style={{ backgroundColor: zone.accent }}
      />
      {zone.kicker}
    </span>
  );
}

/** ردیفِ سه‌فاکته — سه عدد کنارِ هم به‌جای فهرستِ عمودی، برای خلاصه‌ی سریع‌تر */
function ZoneFacts({ zone }) {
  return (
    <div className="mt-[20px] grid grid-cols-3 gap-[10px] border-t border-black/[0.08] pt-[16px] md:mt-[26px] md:gap-[16px]">
      {zone.facts.map(fact => (
        <div key={fact.label} className="text-right">
          <p className="text-[10.5px] font-[700] tracking-[0.04em] text-[#7C8A87] md:text-[11.5px]">
            {fact.label}
          </p>
          <p className="mt-[4px] text-[12.5px] leading-[1.5] font-[600] text-[#1C302C] md:text-[13.5px]">
            {fact.value}
          </p>
        </div>
      ))}
    </div>
  );
}

function ZonePanel({ zone, index, total, progress }) {
  const [start, end] = rangeFor(index, total);
  const fade = (end - start) * 0.22;
  const isFirst = index === 0;
  const isLast = index === total - 1;

  /**
   * سه شکلِ جداگانه، بدون هیچ epsilonِ نزدیک‌به‌صفر:
   * - اقلیمِ اول از همان لحظه‌ی صفر با شفافیتِ کامل شروع می‌شود (چیزی قبلش نیست که از آن فید این کند)
   * - اقلیمِ آخر تا همان انتهای سکشن با شفافیتِ کامل می‌ماند (چیزی بعدش نیست)
   * - بقیه فید این و فید اوت کامل دارند
   * کیف‌فریم‌ها اینجا (جاوااسکریپت ساده) ساخته می‌شوند و خودِ useTransform
   * همیشه یک‌بار و بدون‌شرط صدا زده می‌شود — تا قانون Hooks نشکند.
   */
  let keyframes;
  if (isFirst && isLast) {
    keyframes = [
      [0, 1],
      [1, 1],
    ];
  } else if (isFirst) {
    keyframes = [
      [start, 1],
      [end - fade, 1],
      [end, 0],
    ];
  } else if (isLast) {
    keyframes = [
      [start, 0],
      [start + fade, 1],
      [end, 1],
    ];
  } else {
    keyframes = [
      [start, 0],
      [start + fade, 1],
      [end - fade, 1],
      [end, 0],
    ];
  }
  const opacity = useTransform(
    progress,
    keyframes.map(([input]) => input),
    keyframes.map(([, output]) => output),
  );

  // هرچه اقلیمی فعال‌تر باشد، بالاتر می‌نشیند — حتی اگر یک پنلِ دیگر به‌هر
  // دلیلی شفافیتِ باقیمانده داشته باشد، پنلِ کاملاً دیده‌شده همیشه رویش است.
  const zIndex = useTransform(opacity, value => Math.round(value * 10));

  // فقط opacity:0 کافی نبود — مرورگر گاهی لایه‌ی کامپوزیتِ یک پنلِ کاملاً محو
  // را باطل نمی‌کند و باقیمانده‌ی تصویریِ آن («ارواح») زیرِ پنل بعدی می‌ماند.
  // visibility:hidden وقتی واقعاً محو شده، پنل را کاملاً از رندر حذف می‌کند.
  const visibility = useTransform(opacity, value => (value < 0.02 ? 'hidden' : 'visible'));

  const textY = useTransform(progress, [start, end], [24, -24]);
  const photoY = useTransform(progress, [start, end], [14, -14]);

  return (
    <motion.div
      style={{ opacity, zIndex, visibility, willChange: 'opacity' }}
      className="pointer-events-none absolute inset-0"
    >
      <div className="relative mx-auto flex h-full w-full max-w-[1180px] flex-col justify-center gap-[24px] px-[20px] md:flex-row-reverse md:items-center md:justify-end md:gap-[56px] md:px-[40px]">
        {/* عکسِ اقلیم — کارتِ گردگوشه‌ی بزرگ، نه مدالِ شناور */}
        <motion.div
          style={{ y: photoY }}
          className="relative aspect-square w-full max-w-[300px] shrink-0 self-center overflow-hidden rounded-[20px] shadow-[0_28px_60px_-28px_rgba(14,43,39,0.5)] sm:max-w-[340px] md:w-[min(40vw,420px)] md:max-w-none"
        >
          <Image
            src={zone.image}
            alt={zone.name}
            fill
            sizes="(max-width: 767px) 90vw, 420px"
            className="object-cover"
          />
        </motion.div>

        <motion.div
          style={{ y: textY }}
          className="w-full text-center md:max-w-[520px] md:flex-1 md:text-right"
        >
          <div className="flex justify-center md:justify-start">
            <ZoneStamp zone={zone} />
          </div>

          <h3 className="mt-[14px] text-[30px] leading-[1.25] font-[800] text-[#0E2B27] sm:text-[36px] md:mt-[18px] md:text-[54px] md:leading-[1.2]">
            {zone.name}
          </h3>

          <p className="mx-auto mt-[12px] max-w-[420px] text-[14.5px] leading-[1.95] text-[#4E5F5C] md:mx-0 md:mt-[16px] md:max-w-[440px] md:text-[16.5px] md:leading-[2]">
            {zone.line}
          </p>

          <div className="mx-auto max-w-[420px] md:mx-0">
            <ZoneFacts zone={zone} />
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

function ZoneTick({ zone, index, total, progress }) {
  const [start, end] = rangeFor(index, total);
  const scaleX = useTransform(progress, [start, end], [0, 1]);

  return (
    <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-black/[0.08]">
      <motion.div
        className="h-full w-full origin-right"
        style={{ backgroundColor: zone.accent, scaleX }}
      />
    </div>
  );
}

export default PromoZoneJourney;
