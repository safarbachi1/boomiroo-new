'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import MagneticCta from './MagneticCta';

/**
 * غروب — پرده‌ی اول.
 *
 * عکس: اقامتگاه سمت چپ کادر، نیمه‌ی راست خودش تقریباً سفید است. متن RTL روی همان
 * نیمه‌ی سفید می‌نشیند، پس تنها یک گرادیانِ سفیدِ ملایم از راست به چپ کافی است تا
 * روی هر برشی از عکس هم متن خوانا بماند — نه پرده‌ی تیره‌ای که رنگ‌بندیِ روشنِ
 * عکس را خفه کند.
 */
function PromoHero() {
  const reduce = useReducedMotion();
  const ref = useRef(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });

  const imageScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  const rise = {
    hidden: { opacity: 0, y: reduce ? 0 : 26 },
    show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } },
  };

  const sequence = {
    hidden: {},
    show: { transition: { staggerChildren: reduce ? 0 : 0.1, delayChildren: 0.15 } },
  };

  return (
    <section
      ref={ref}
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-white"
    >
      <motion.div style={reduce ? undefined : { scale: imageScale }} className="absolute inset-0">
        <Image
          src="/assets/img/promo/hero-promo.webp"
          alt=""
          aria-hidden="true"
          fill
          priority
          quality={82}
          sizes="(max-width: 1681px) 100vw, 1681px"
          className="object-cover object-center"
        />
        {/* گرادیانِ سفید — نه برای پنهان‌کردنِ عکس، فقط برای تضمینِ کنتراستِ متن */}
        <div className="absolute inset-0 bg-gradient-to-l from-white/85 via-white/35 to-transparent md:from-white/78 md:via-white/20 md:to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-[30%] bg-gradient-to-t from-white/70 to-transparent" />
      </motion.div>

      <motion.div
        style={reduce ? undefined : { y: contentY, opacity: contentOpacity }}
        className="absolute right-[20px] top-[22px] z-20 md:right-[40px] md:top-[26px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: reduce ? 1 : 1 }}
      >
        <Link
          href="/"
          aria-label="بومیرو"
          className="flex items-center focus-visible:ring-2 focus-visible:ring-[#159D9B] focus-visible:outline-none"
        >
          <Image
            src="/assets/img/logo/logo.png"
            alt="بومیرو"
            width={110}
            height={110}
            priority
            className="h-[64px] w-[64px] object-contain drop-shadow-[0_2px_10px_rgba(0,0,0,0.2)] md:h-[92px] md:w-[92px]"
          />
        </Link>
      </motion.div>

      <motion.div
        variants={sequence}
        initial="hidden"
        animate="show"
        style={reduce ? undefined : { y: contentY, opacity: contentOpacity }}
        className="relative mx-auto flex h-full w-full max-w-[1180px] flex-col justify-end px-[20px] pt-[16vh] pb-[7vh] md:px-[40px] md:pb-[4vh]"
      >
        <motion.div variants={rise} className="max-w-[600px] md:max-w-[860px]">
          <h1 className="text-right text-[38px] leading-[1.25] font-[800] text-[#0E2B27] sm:text-[46px] md:text-[84px] md:leading-[1.12] md:tracking-[-0.01em]">
            امشب یک خانه
            <br />
            <span className="text-[#159D9B]">منتظر توست</span>
          </h1>

          <p className="mt-[18px] max-w-[640px] text-right text-[16px] leading-[2.05] text-[#3F534F] md:mt-[22px] md:max-w-[680px] md:text-[19px]">
            نه اتاق شماره‌دار. خانه‌ای در روستا، با میزبانی که خودش همان‌جا زندگی می‌کند و در را باز
            می‌کند.
          </p>
        </motion.div>

        <motion.div variants={rise} className="mt-[28px] md:mt-[34px]">
          <MagneticCta href="/accommodations">اقامتگاه امشب را پیدا کن</MagneticCta>
        </motion.div>
      </motion.div>

      {!reduce && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.6, duration: 0.8 }}
          className="absolute bottom-[26px] left-1/2 -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, 9, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            className="h-[34px] w-[1px] bg-gradient-to-b from-[#0E2B27]/35 to-transparent"
          />
        </motion.div>
      )}
    </section>
  );
}

export default PromoHero;
