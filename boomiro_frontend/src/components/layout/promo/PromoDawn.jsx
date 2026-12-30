'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import MagneticCta from './MagneticCta';

/**
 * پرده‌ی آخر — سپیده.
 *
 * تمامِ صفحه سفید بود؛ اینجا تنها جایی است که سبزِ برند تمام‌قد میدان می‌گیرد —
 * پایانِ سینمایی، به رنگِ همان سبزِ غالبِ صفحه، نه تیرگیِ شب. صفحه همین‌جا تمام
 * می‌شود و آخرین چیزی که کاربر می‌بیند تنها دکمه‌ی تبدیل است.
 */
function PromoDawn() {
  const reduce = useReducedMotion();
  const ref = useRef(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end end'],
  });

  const dawnHeight = useTransform(scrollYProgress, [0, 1], ['12%', '78%']);
  const imageOpacity = useTransform(scrollYProgress, [0, 1], [0.18, 0.32]);

  return (
    <section
      ref={ref}
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-[#0E6E6D]"
    >
      <motion.div
        style={reduce ? { opacity: 0.22 } : { opacity: imageOpacity }}
        className="absolute inset-0"
      >
        <Image
          src="/assets/img/promo/cta-promo.png"
          alt=""
          aria-hidden="true"
          fill
          sizes="100vw"
          quality={78}
          className="object-cover object-bottom"
        />
      </motion.div>

      {/* طلوع — نوارِ نورِ کهربایی که با اسکرول از پایین بالا می‌آید */}
      <motion.div
        aria-hidden="true"
        style={reduce ? { height: '55%' } : { height: dawnHeight }}
        className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#FFA200]/30 via-[#FFC94D]/10 to-transparent"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0A5654]/55 via-[#0E6E6D]/10 to-transparent" />

      <motion.div
        initial={{ opacity: 0, y: reduce ? 0 : 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="relative mx-auto w-full max-w-[760px] px-[20px] text-center md:px-[40px]"
      >
        <span className="inline-flex items-center gap-[9px] text-[12.5px] font-[600] tracking-[0.14em] text-[#FFC94D]">
          <span className="h-[1px] w-[26px] bg-[#FFC94D]/60" />
          سپیده
        </span>

        <h2 className="mt-[26px] text-[34px] leading-[1.4] font-[800] text-white md:text-[58px] md:leading-[1.25]">
          صبح که بیدار شوی،
          <br />
          یک روستا هم بیدار شده
        </h2>

        <p className="mx-auto mt-[24px] max-w-[460px] text-[15px] leading-[2.15] text-white/75 md:text-[17px]">
          سفر بعدی‌ات را جایی برو که ماندن‌ات اثر داشته باشد. پول تو در همان روستا می‌ماند و مقصدِ
          بعدی برای مسافری دیگر هم ساخته می‌شود.
        </p>

        <div className="mt-[44px] flex justify-center">
          <MagneticCta href="/accommodations" tone="invert">
            اقامتگاه امشب را پیدا کن
          </MagneticCta>
        </div>

        <div className="mt-[44px] flex flex-wrap items-center justify-center gap-x-[24px] gap-y-[10px] text-[12px] text-white/55">
          <span>۴۵۰+ اقامتگاه فعال</span>
          <span className="h-[3px] w-[3px] rounded-full bg-white/30" />
          <span>۱۱۵۰+ مسافر همراه</span>
          <span className="h-[3px] w-[3px] rounded-full bg-white/30" />
          <span>پرداخت امن</span>
        </div>
      </motion.div>
    </section>
  );
}

export default PromoDawn;
