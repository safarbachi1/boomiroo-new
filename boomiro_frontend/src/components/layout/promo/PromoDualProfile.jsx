'use client';

import { motion, useReducedMotion } from 'motion/react';

/**
 * پرده‌ی دو نقش — یک آدم، دو پروفایل.
 *
 * برخلاف نسخه‌ی قبلی، اینجا سوییچِ تحمیل‌کننده نیست که بین دو حالت جابه‌جا شوی و
 * همیشه یکی پنهان بماند. دو نقش کنارِ هم نمایش داده می‌شود: مهمان و میزبان. برایِ
 * این‌که انتخاب با خودِ کاربر باشد و جزئیات هر دو یک‌جا دیده شود.
 * هر نقشِ Pan باد یک رنگِ جانبیِ خودش دارد (سبزِ برند برای مهمان، نارنجی برای میزبان).
 */
const ROLES = [
  {
    key: 'guest',
    accent: '#159D9B',
    label: 'پروفایل کاربری',
    role: 'مهمان',
    sub: 'هر وقت سفر می‌رود، اینجاست',
    body: 'هر رزروی که برای ماندن در خانه‌ی دیگری می‌زنی، اینجا جایِ خودش را دارد؛ از جمع اقامتگاه و مسیرها تا هر پرداخت و گفت‌وگو. طوری که سفرِ بعدی‌ات از همین یادگاری‌ها شروع می‌شود.',
    features: [
      {
        title: 'رزروی اقامتگاه و تور',
        desc: 'با تقویمِ واقعیِ میزبان، و قیمتی که خودش گذاشته. نه کمتر، نه بیشتر.',
      },
      {
        title: 'کیف پول و تسویه',
        desc: 'هر شارژ، فاکتور و برگشتِ نقدی در یک جای مشخص، بدون پشت‌دریا.',
      },
      {
        title: 'گفت‌وگو با میزبان',
        desc: 'قبل از قطعی کردن، هر سؤالی‌ات را همان کسی جواب بدهد که در را باز می‌کند.',
      },
    ],
    note: 'تاریخچه‌ی سفرت، نشانه‌ی سفرِ بعدی است.',
  },
  {
    key: 'host',
    accent: '#FFA200',
    label: 'پروفایل بومبان',
    role: 'میزبان',
    sub: 'وقتی خانه‌ات را ثبت کنی، تو همین‌جایی',
    body: 'خانه‌ات خالی، ثبتش می‌کنی و بومبان می‌شوی. قیمت، تقویم و پذیرشِ مهمان‌ها همه از همین‌پروفایل مدیریت می‌شود، بدون اینکه جای دیگری از حساب‌ات جدا شود.',
    features: [
      {
        title: 'مدیریت اقامتگاه',
        desc: 'عکس، قیمت، امکانات و تقویمِ موجودیت را خودت تغییر می‌دهی.',
      },
      {
        title: 'درخواست‌ها و تایید',
        desc: 'هر رزروِ در انتظار را از همین‌جا می‌پذیری یا رد می‌کنی؛ تأخیری در کار نیست.',
      },
      {
        title: 'درآمد و تراکنش',
        desc: 'پولِ هر شب، بی‌واسطه و شفاف به حساب بانکی‌ات می‌رسد.',
      },
    ],
    note: 'همه‌ی این‌ها همزمان؛ بدون هیچ حسابِ دوم.',
  },
];

function PromoDualProfile() {
  const reduce = useReducedMotion();

  return (
    <section className="bg-white py-[96px] md:py-[130px]">
      <div className="mx-auto w-full max-w-[1180px] px-[20px] md:px-[40px]">
        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6 }}
        >
          <p className="text-[12.5px] font-[600] tracking-[0.14em] text-[#FFA200]">
            یک حساب، دو نقش
          </p>

          <h2 className="mt-[18px] max-w-[640px] text-right text-[28px] leading-[1.5] font-[800] text-[#0E2B27] md:text-[46px] md:leading-[1.35]">
            مهمان باش، یا میزبان
          </h2>

          <p className="mt-[16px] max-w-[520px] text-right text-[15px] leading-[2.1] text-[#5B6B68] md:text-[16.5px]">
            بومیرو جدا نمی‌کند که تو این سفر مهمانی یا در سفرِ بعدی میزبان خواهی بود. یک حساب داری؛
            بسته به موقعیت، دو جا از آن نگه‌داری می‌شود.
          </p>
        </motion.div>

        <div className="mt-[44px] grid grid-cols-1 gap-[16px] md:mt-[56px] md:grid-cols-2">
          {ROLES.map((profile, index) => (
            <RolePanel key={profile.key} role={profile} index={index} reduce={reduce} />
          ))}
        </div>
      </div>
    </section>
  );
}

function RolePanel({ role: profile, index, reduce }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: reduce ? 0 : 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{ duration: 0.55, delay: reduce ? 0 : index * 0.12 }}
      className="relative flex flex-col overflow-hidden rounded-[18px] border border-black/[0.07] bg-[#FAFDFC] p-[26px] md:p-[36px]"
    >
      {/* نوارِ رنگِ هر نقش روی لبه‌ی راست */}
      <span
        aria-hidden="true"
        className="absolute top-0 right-0 h-full w-[3px]"
        style={{ backgroundColor: profile.accent }}
      />

      <div className="flex items-center gap-[14px]">
        <span
          className="text-[26px] leading-none font-[800] md:text-[32px]"
          style={{ color: profile.accent }}
        >
          {profile.role}
        </span>
        <span
          className="rounded-full px-[12px] py-[5px] text-[11.5px] font-[700]"
          style={{ backgroundColor: `${profile.accent}1A`, color: profile.accent }}
        >
          {profile.label}
        </span>
      </div>

      <p className="mt-[6px] text-[13px] font-[600] text-[#8A9694]">{profile.sub}</p>
      <p className="mt-[14px] text-right text-[14.5px] leading-[2.15] text-[#3F534F]">
        {profile.body}
      </p>

      <ul className="mt-[24px] flex flex-col divide-y divide-black/[0.06] border-t border-black/[0.06]">
        {profile.features.map(feature => (
          <li key={feature.title} className="py-[14px]">
            <div className="flex items-baseline gap-[12px]">
              <span
                className="h-[10px] w-[3px] shrink-0 translate-y-[-2px] rounded-full"
                style={{ backgroundColor: profile.accent }}
              />
              <span className="text-right text-[15px] font-[700] text-[#0E2B27]">
                {feature.title}
              </span>
            </div>
            <p className="mt-[4px] pr-[15px] text-right text-[13px] leading-[1.95] text-[#5B6B68]">
              {feature.desc}
            </p>
          </li>
        ))}
      </ul>

      <p
        className="mt-[18px] border-t border-black/[0.06] pt-[16px] text-right text-[13px] font-[600]"
        style={{ color: profile.accent }}
      >
        {profile.note}
      </p>
    </motion.div>
  );
}

export default PromoDualProfile;
