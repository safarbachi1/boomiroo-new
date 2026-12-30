'use client';

import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

/**
 * پرده‌ی دوم — چرا این مسئله است.
 *
 * دو جمله‌ی متضاد که با اسکرول از دو طرف وارد می‌شوند و در وسط به هم می‌رسند:
 * یک طرف مسافری که جای واقعی پیدا نمی‌کند، طرف دیگر خانه‌ای که خالی می‌ماند.
 * حرکت، خودِ استدلال است: دو نیازِ روبه‌رو که کسی به هم وصلشان نکرده.
 */
function PromoProblem() {
  const reduce = useReducedMotion();
  const ref = useRef(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'center center'],
  });

  const rightX = useTransform(scrollYProgress, [0, 1], [120, 0]);
  const leftX = useTransform(scrollYProgress, [0, 1], [-120, 0]);
  const opacity = useTransform(scrollYProgress, [0.15, 0.75], [0, 1]);
  const linkWidth = useTransform(scrollYProgress, [0.6, 1], ['0%', '100%']);

  return (
    // overflow-hidden لازم است: دو ستون از بیرون کادر وارد می‌شوند
    <section ref={ref} className="overflow-hidden bg-[#F2FAF8] py-[110px] md:py-[160px]">
      <div className="mx-auto w-full max-w-[1180px] px-[20px] md:px-[40px]">
        <div className="grid grid-cols-1 items-center gap-[36px] md:grid-cols-[1fr_auto_1fr]">
          <motion.div
            style={reduce ? undefined : { x: rightX, opacity }}
            className="text-right md:order-1"
          >
            <p className="text-[13px] font-[600] tracking-[0.1em] text-[#0E6E6D]">مسافر</p>
            <p className="mt-[14px] text-[22px] leading-[1.75] font-[700] text-[#0E2B27] md:text-[30px] md:leading-[1.6]">
              دنبال جای واقعی می‌گردد،
              <br />
              به هتلِ بی‌نام‌ونشان می‌رسد.
            </p>
          </motion.div>

          {/* خطِ اتصال — همان کاری که بومیرو می‌کند */}
          <div className="order-3 h-[2px] w-full overflow-hidden bg-black/[0.07] md:order-2 md:h-[120px] md:w-[2px]">
            <motion.div
              className="h-[2px] w-full bg-[#159D9B] md:h-full md:w-[2px]"
              style={reduce ? { width: '100%' } : { width: linkWidth, height: '100%' }}
            />
          </div>

          <motion.div
            style={reduce ? undefined : { x: leftX, opacity }}
            className="text-right md:order-3 md:text-left"
          >
            <p className="text-[13px] font-[600] tracking-[0.1em] text-[#159D9B]">روستا</p>
            <p className="mt-[17px] text-[22px] leading-[1.75] font-[700] text-[#0E2B27] md:text-[30px] md:leading-[1.6]">
              خانه‌ی خالی دارد،
              <br />
              راهی برای دیده‌شدن ندارد.
            </p>
          </motion.div>
        </div>

        <motion.p
          initial={{ opacity: 0, y: reduce ? 0 : 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.7 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mx-auto mt-[64px] max-w-[560px] text-center text-[15px] leading-[2.2] text-[#3F534F] md:text-[17px]"
        >
          بومیرو دقیقا همان یک خط است: وصل‌کردنِ این دو، بدون واسطه‌ی اضافه. پولِ هر رزرو هم
          بی‌واسطه به دستِ همان میزبان محلی می‌رسد.
        </motion.p>
      </div>
    </section>
  );
}

export default PromoProblem;
