'use client';

import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

/**
 * پرده‌ی سوم — حلقه‌ی سفر.
 *
 * سکشن پین می‌شود و کاربر با اسکرول، حلقه‌ی رشدِ مقصدها را قدم‌به‌قدم دنبال
 * می‌کند: هر شب، مقصدِ تازه‌ای برای شبِ بعد. چهار قدم یک زنجیره‌ی علّیِ واقعی
 * هستند (هر کدام باعث بعدی می‌شود)، پس شماره و خطِ پیوسته اطلاعات‌اند، نه
 * تزیین. عددِ کنار هر قدم هم با پیشرفت بالا می‌رود.
 */
const beats = [
  {
    step: 'یک',
    title: 'یک خانه، تازه روی نقشه',
    body: 'هر میزبانی که درِ خانه‌اش را باز می‌کند، یک مقصدِ تازه برای شبِ بعدی اضافه می‌کند.',
  },
  {
    step: 'دو',
    title: 'نفرِ بعدی تا همان در می‌آید',
    body: 'یک عکس یا یک مسیرِ محلی، مسافرِ اول را تا همان خانه‌ی تازه می‌کشاند؛ او شبِ اول را پر می‌کند.',
  },
  {
    step: 'سه',
    title: 'میزبان می‌ماند، راه کامل‌تر می‌شود',
    body: 'درآمدِ همین شب، دلیلی برای باز ماندنِ در است؛ و تجربه‌ی مسافر، راهِ رسیدن را برای بعدی‌ها هموارتر می‌کند.',
  },
  {
    step: 'چهار',
    title: 'شبِ بعد، جایِ بیشتری دارد',
    body: 'هر رزرو، حلقه را یک دور بزرگ‌تر می‌کند. خانه‌ای که تو دیدی، مقصدِ سفرِ بعدیِ کسی دیگر است؛ حلقه بسته و پیوسته است.',
  },
];

function PromoTrace() {
  const reduce = useReducedMotion();
  const ref = useRef(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end end'],
  });

  // مسیر به‌جای transform با ارتفاع/عرض جلو می‌رود تا هیچ keyframeِ WAAPI
  // با offset نامنظم نسازد (منبع خطای «Offsets must be monotonically non-decreasing»).
  const lineHeight = useTransform(scrollYProgress, [0.05, 0.95], ['0%', '100%']);
  const lineWidth = useTransform(scrollYProgress, [0.05, 0.95], ['0%', '100%']);

  return (
    <section ref={ref} className="relative bg-[#F2FAF8]" style={{ height: '340svh' }}>
      <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden">
        <div className="mx-auto w-full max-w-[1180px] px-[20px] md:px-[40px]">
          <p className="text-[12.5px] font-[600] tracking-[0.14em] text-[#159D9B]">حلقه‌ی سفر</p>

          <h2 className="mt-[18px] max-w-[720px] text-right text-[28px] leading-[1.5] font-[800] text-[#0E2B27] md:text-[46px] md:leading-[1.35]">
            هر شب، مقصدِ تازه‌ای برای
            <span className="text-[#159D9B]"> شبِ بعد</span>
          </h2>

          <div className="relative mt-[52px]">
            {/* ریلِ مسیر */}
            <div className="absolute top-0 right-[7px] h-full w-[2px] bg-black/[0.08] md:right-auto md:left-0 md:h-[2px] md:w-full">
              <motion.div
                className="h-full w-full bg-[#FFA200]"
                style={reduce ? undefined : { height: lineHeight, width: lineWidth }}
              />
            </div>

            <ol className="grid grid-cols-1 gap-[26px] pt-[6px] pr-[30px] md:grid-cols-4 md:gap-[24px] md:pt-[34px] md:pr-0">
              {beats.map((beat, index) => (
                <Beat
                  key={beat.step}
                  beat={beat}
                  index={index}
                  total={beats.length}
                  progress={scrollYProgress}
                  reduce={reduce}
                />
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

function Beat({ beat, index, total, progress, reduce }) {
  const size = 1 / total;
  const start = index * size;

  // پنجره همیشه در بازه‌ی [0,1] و صعودیِ صرف می‌ماند تا هیچ offsetِ ناصعودی نسازد.
  const lo = Math.max(0, start - 0.04);
  const hi = Math.min(1, start + 0.11);
  const opacity = useTransform(progress, [lo, hi], [0.22, 1]);
  const y = useTransform(progress, [lo, hi], [14, 0]);

  return (
    <motion.li style={reduce ? undefined : { opacity, y }} className="relative md:pr-[2px]">
      <span
        aria-hidden="true"
        className="absolute top-[8px] right-[-30px] h-[10px] w-[10px] rounded-full bg-[#FFA200] md:top-[-40px] md:right-auto md:left-0"
      />

      <span className="text-[13px] font-[700] text-[#FFA200]">{beat.step}</span>

      <h3 className="mt-[12px] text-right text-[18px] leading-[1.7] font-[700] text-[#0E2B27] md:text-[21px]">
        {beat.title}
      </h3>

      <p className="mt-[10px] text-right text-[13.5px] leading-[2.05] text-[#5B6B68]">
        {beat.body}
      </p>
    </motion.li>
  );
}

export default PromoTrace;
