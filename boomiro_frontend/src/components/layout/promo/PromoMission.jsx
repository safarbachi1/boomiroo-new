'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { offerings, hostSteps } from '@/features/promo/data';

/**
 * پرده‌ی میانه — «بومیرو چیست».
 *
 * بعد از پرده‌ی احساسیِ مسئله، اینجا یک نفس و توضیح کوتاه است که پلتفرم واقعاً چه
 * کاری می‌کند: برای مسافر، برای مسافرِ توری، و برای میزبان.
 */
function PromoMission() {
  const reduce = useReducedMotion();

  return (
    <section className="bg-white py-[96px] md:py-[140px]">
      <div className="mx-auto w-full max-w-[1180px] px-[20px] md:px-[40px]">
        <div className="grid grid-cols-1 gap-[48px] lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: reduce ? 0 : 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5"
          >
            <span className="text-[12.5px] font-[600] tracking-[0.14em] text-[#FFA200]">
              بومیرو چیست؟
            </span>

            <h2 className="mt-[18px] text-right text-[28px] leading-[1.55] font-[800] text-[#0E2B27] md:text-[40px] md:leading-[1.4]">
              رزروِ خانه‌های مردم،
              <br />
              <span className="text-[#159D9B]">بی هیچ واسطه‌ی اضافه</span>
            </h2>

            <p className="mt-[20px] max-w-[46ch] text-right text-[15px] leading-[2.15] text-[#3F534F] md:text-[16px]">
              بومیرو فهرستی از اقامتگاه‌های بومی است؛ خانه‌ها و سراهایی که خودِ میزبان در همان روستا
              اداره‌شان می‌کند. قیمت، تقویم و قوانین هر خانه دست خودِ میزبان است و پولِ رزرو
              بی‌واسطه به او می‌رسد. مسافر جای واقعی پیدا می‌کند، روستا شغل نگه می‌دارد.
            </p>

            <p className="mt-[14px] max-w-[46ch] text-right text-[15px] leading-[2.15] text-[#5B6B68]">
              این فقط رزرو نیست. بومیرو نقشه‌ی اقامت و مسیرهای محلی را هم می‌سازد تا سفرِ قبل از
              رسیدن، نصفِ راهِ آن را بدانیم چه انتظاری داشته باشیم؛ از ساعتِ صبحانه تا چند قدم تا ارزان‌ترین
              راهِ رسیدن.
            </p>
          </motion.div>

          <div className="flex flex-col gap-[6px] lg:col-span-7">
            {offerings.map((item, index) => {
              return (
                <motion.div
                  key={item.key}
                  initial={{ opacity: 0, y: reduce ? 0 : 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.5 }}
                  transition={{ duration: 0.5, delay: reduce ? 0 : index * 0.08 }}
                  className="group border-t border-black/[0.07] first:border-t-0"
                >
                  <Link
                    href={item.href}
                    className="flex flex-col gap-[10px] py-[22px] md:flex-row md:items-center md:gap-[24px]"
                  >
                    <span className="w-[150px] shrink-0 text-[12px] font-[600] tracking-[0.1em] text-[#FFA200] md:w-[110px]">
                      {item.kicker}
                    </span>

                    <div className="flex-1">
                      <h3 className="text-right text-[18px] leading-[1.6] font-[700] text-[#0E2B27] transition-colors duration-200 group-hover:text-[#159D9B] md:text-[22px]">
                        {item.title}
                      </h3>
                      <p className="mt-[6px] max-w-[520px] text-right text-[13.5px] leading-[2.1] text-[#5B6B68]">
                        {item.body}
                      </p>
                    </div>

                    <span className="shrink-0 text-[13px] font-[600] text-[#159D9B] opacity-70 transition-opacity duration-200 group-hover:opacity-100">
                      {item.cta}
                      <span aria-hidden="true" className="mr-[6px]">
                        ←
                      </span>
                    </span>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* بومبان‌شدن — مسیر سه‌قدمی برای میزبان‌ها */}
        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6 }}
          className="mt-[40px] grid grid-cols-1 gap-[6px] md:mt-[64px] md:grid-cols-4 md:gap-[24px]"
        >
          <div className="md:pr-[16px]">
            <span className="text-[12.5px] font-[600] tracking-[0.14em] text-[#FFA200]">
              تو هم میزبان
            </span>
            <p className="mt-[8px] text-[14px] leading-[2] text-[#5B6B68]">
              خانه‌ات خالی می‌ماند؟ ثبتش کن و چند قدم تا اولین میهمان.
            </p>
          </div>

          <div className="col-span-3 grid grid-cols-1 gap-[6px] md:grid-cols-3 md:gap-[6px]">
            {hostSteps.map((step, index) => (
              <div key={step.title} className="rounded-[14px] bg-[#F2FAF8] px-[18px] py-[18px]">
                <span className="text-[12px] font-[800] text-[#159D9B]">{toFaNum(index + 1)}</span>
                <h4 className="mt-[8px] text-[15px] font-[700] text-[#0E2B27]">{step.title}</h4>
                <p className="mt-[8px] text-[13px] leading-[1.95] text-[#5B6B68]">{step.body}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

const FA = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
function toFaNum(n) {
  return String(n)
    .split('')
    .map(d => FA[Number(d)] ?? d)
    .join('');
}

export default PromoMission;
