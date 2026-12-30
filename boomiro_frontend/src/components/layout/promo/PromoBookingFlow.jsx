'use client';

import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

/**
 * پرده‌ی توضیح — چطور رزرو می‌کنی.
 *
 * دو مسیرِ رزروی بومیرو (اقامتگاه و تور) یک تفاوتِ واقعی دارند: یکی از روی تقویمِ
 * میزبان رزرو می‌شود، دیگری فقط ظرفیت می‌خواهد. به‌جای اینکه کاربر وسطِ داستان
 * مجبور به جابه‌جایی بین دو تب شود و همیشه یکی پنهان بماند، هر دو مسیرِ شماره‌دار
 * کنار هم می‌شود؛ چون ترتیبِ گام‌ها اینجا واقعاً اطلاعات است. رنگِ سبز برند برایِ
 * اقامتگاه، نارنجی برایِ تور.
 */
const STAY_STEPS = [
  { title: 'تاریخ اقامت را بگو', body: 'از تقویم اقامتگاه، شبِ ورود و خروج را مشخص می‌کنی.' },
  { title: 'مهمان‌ها را بشمار', body: 'چند نفرید و کدام اتاق را لازم دارید.' },
  { title: 'اطلاعات مهمان‌ها', body: 'اسم و مشخصات کسانی که همراهت می‌آیند.' },
  {
    title: 'تایید میزبان یا رزرو فوری',
    body: 'برخی اقامتگاه‌ها همان لحظه فوری‌اند و پرداخت می‌کنی؛ بقیه تا تأییدِ میزبان «در انتظار» می‌مانند.',
  },
  {
    title: 'پرداخت و قطعی‌شدن',
    body: 'بعد از تأیید (یا بی‌درنگ، اگر فوری بود) جای تو محفوظ می‌شود.',
  },
];

const TOUR_STEPS = [
  { title: 'ظرفیت گروه را بگیر', body: 'برای تور تاریخ لازم نیست؛ ظرفیتِ گروه را رزرو می‌کنی.' },
  { title: 'اطلاعات هر نفر', body: 'اسم و مشخصاتِ همراهانی که با هم می‌روید.' },
  { title: 'تأییدِ مجری تور', body: 'رزرو «در انتظار تأیید» می‌ماند تا جای گروه قطعی شود.' },
  { title: 'پرداخت و صادر شدن بلیت', body: 'بعد از تأیید، بلیت‌های تور برایت صادر می‌شود.' },
];

const FA = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
function toFaNum(n) {
  return String(n)
    .split('')
    .map(d => FA[Number(d)] ?? d)
    .join('');
}

function PromoBookingFlow() {
  const reduce = useReducedMotion();
  const ref = useRef(null);

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] });
  const revealY = useTransform(scrollYProgress, [0, 1], [26, 0]);
  const revealOpacity = useTransform(scrollYProgress, [0.1, 0.85], [0, 1]);

  return (
    <section ref={ref} className="bg-white py-[96px] md:py-[130px]">
      <motion.div
        style={reduce ? undefined : { y: revealY, opacity: revealOpacity }}
        className="mx-auto w-full max-w-[1180px] px-[20px] md:px-[40px]"
      >
        <p className="text-[12.5px] font-[600] tracking-[0.14em] text-[#159D9B]">چطور کار می‌کند</p>

        <h2 className="mt-[18px] max-w-[640px] text-right text-[28px] leading-[1.5] font-[800] text-[#0E2B27] md:text-[46px] md:leading-[1.35]">
          از انتخاب تا رزروِ قطعی
        </h2>

        <p className="mt-[16px] max-w-[540px] text-right text-[15px] leading-[2.1] text-[#5B6B68] md:text-[16.5px]">
          بومیرو دو مسیرِ رزرو دارد: اقامتگاه و تور. تفاوت‌شان فقط در یک چیز است؛ اقامتگاه از رویِ
          تقویمِ میزبان رزرو می‌شود و تور فقط ظرفیت می‌خواهد.
        </p>

        <div className="mt-[44px] flex flex-col gap-[44px] md:mt-[60px]">
          <FlowGroup
            label="اقامتگاه"
            accent="#159D9B"
            note="بر اساسِ تقویمِ میزبان"
            steps={STAY_STEPS}
            cols="md:grid-cols-5"
          />
          <FlowGroup
            label="تور"
            accent="#FFA200"
            note="بر اساسِ ظرفیتِ گروه"
            steps={TOUR_STEPS}
            cols="md:grid-cols-4"
          />
        </div>

        <p className="mt-[44px] border-t border-black/[0.07] pt-[22px] text-right text-[12.5px] leading-[2.1] text-[#7C8A87]">
          تأییدِ نهاییِ هر دو مسیر با همان کسی است که اقامتگاه یا تور را ثبت کرده؛ رزروها را در
          پروفایلِ خودش می‌بینی و از همان‌جا قبول یا رد می‌کند.
        </p>
      </motion.div>
    </section>
  );
}

function FlowGroup({ label, accent, note, steps, cols, reduce }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: reduce ? 0 : 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.55 }}
      className="border-t border-black/[0.07] pt-[22px]"
    >
      <div className="flex flex-wrap items-baseline gap-x-[12px] gap-y-[4px]">
        <span
          className="text-[20px] leading-none font-[800] md:text-[26px]"
          style={{ color: accent }}
        >
          {label}
        </span>
        <span className="text-[12.5px] text-[#8A9694]">{note}</span>
      </div>

      <div className={`mt-[20px] grid grid-cols-1 gap-[12px] md:gap-[14px] ${cols}`}>
        {steps.map((step, index) => (
          <div
            key={step.title}
            className="relative rounded-[14px] border p-[18px]"
            style={{ borderColor: `${accent}30`, backgroundColor: `${accent}0D` }}
          >
            <span
              className="inline-flex h-[24px] w-[24px] min-w-[24px] items-center justify-center rounded-full text-[12px] font-[800]"
              style={{ color: '#FFFFFF', backgroundColor: accent }}
            >
              {toFaNum(index + 1)}
            </span>

            <h3 className="mt-[12px] text-right text-[14.5px] leading-[1.6] font-[700] text-[#0E2B27]">
              {step.title}
            </h3>

            <p className="mt-[6px] text-right text-[12.5px] leading-[1.95] text-[#5B6B68]">
              {step.body}
            </p>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

export default PromoBookingFlow;
