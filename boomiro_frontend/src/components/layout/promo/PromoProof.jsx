'use client';

import { motion, useReducedMotion } from 'motion/react';
import { hostControls } from '@/features/promo/data';

/**
 * پرده‌ی پنجم — اعتماد.
 *
 * بدونِ شمارش: به‌جای شمارشِ فهرست، این بخش می‌گوید چه چیزی واقعاً دستِ خودِ
 * میزبان است؛ آن سه کنترل (قیمت، تقویم، قوانین) مقدمه‌ی همان جمله‌ی پایانی است
 * که بروندادِ واقعیِ میزبان‌بودن را روایت می‌کند. عمداً شمارشی در کار نیست.
 */
function PromoProof() {
  const reduce = useReducedMotion();

  return (
    <section className="bg-white py-[100px] md:py-[140px]">
      <div className="mx-auto w-full max-w-[1180px] px-[20px] md:px-[40px]">
        <div className="max-w-[700px]">
          <span className="text-[12.5px] font-[600] tracking-[0.14em] text-[#FFA200]">
            خانه را چه کسی تعیین می‌کند؟
          </span>

          <h2 className="mt-[18px] text-right text-[28px] leading-[1.55] font-[800] text-[#0E2B27] md:text-[40px] md:leading-[1.4]">
            بومیرو فهرستِ خانه‌های مردم است،
            <br />
            <span className="text-[#159D9B]">نه آرشیوِ اتاق و صنعت</span>
          </h2>

          <p className="mt-[20px] max-w-[600px] text-right text-[15px] leading-[2.15] text-[#3F534F] md:text-[16px]">
            قیمت، تقویم و قوانینِ هر خانه را خودِ میزبان می‌چیند، همان که آنجا زندگی می‌کند؛ بومیرو
            فقط راهِ رسیدن و راهِ پرداخت را کنارِ هم می‌گذارد.
          </p>
        </div>

        <div className="mt-[48px] grid grid-cols-1 gap-[6px] md:mt-[64px] md:grid-cols-3 md:gap-[24px]">
          {hostControls.map((control, index) => (
            <motion.div
              key={control.title}
              initial={{ opacity: 0, y: reduce ? 0 : 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.5, delay: reduce ? 0 : index * 0.08 }}
              className="rounded-[14px] bg-[#F2FAF8] px-[18px] py-[22px]"
            >
              <span
                aria-hidden="true"
                className="block h-[2px] w-[28px] rounded-full bg-[#159D9B]"
              />
              <h4 className="mt-[14px] text-[16px] font-[700] text-[#0E2B27]">{control.title}</h4>
              <p className="mt-[8px] text-right text-[13px] leading-[1.95] text-[#5B6B68]">
                {control.body}
              </p>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6 }}
          className="mt-[80px] border-t border-black/[0.08] pt-[44px] md:mt-[110px]"
        >
          <p className="text-[12.5px] font-[600] tracking-[0.14em] text-[#FFA200]">
            پشتِ هر اقامتگاه
          </p>

          <p className="mt-[20px] max-w-[760px] text-right text-[22px] leading-[1.8] font-[700] text-[#0E2B27] md:text-[32px] md:leading-[1.65]">
            هیچ خانه‌ای در این فهرست، اتاقِ بی‌دردِ یک زنجیره نیست؛ همان کسی که آنجا زندگی می‌کند،
            قیمت و تقویم و قوانینش را خودش می‌چیند. بومیرو فقط درِ خانه را نشان می‌دهد و پولِ رزرو
            بی‌واسطه به همان دست می‌رسد.
          </p>
        </motion.div>
      </div>
    </section>
  );
}

export default PromoProof;
