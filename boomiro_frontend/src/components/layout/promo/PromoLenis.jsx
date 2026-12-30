'use client';

import { ReactLenis } from 'lenis/react';

const easeOutCubic = t => 1 - Math.pow(1 - t, 3);

/**
 * فقط اینرسیِ اسکرول را نرم می‌کند؛ چیز دیگری از این کامپوننت بیرون نمی‌زند.
 *
 * root:true سوار می‌شود روی window، نه یک div بسته‌بندی‌شده — پس useScroll()
 * از framer-motion (که اسکرولِ خودِ window را می‌خواند) بدون تغییر کار می‌کند.
 *
 * options اینجا تعریف می‌شود، نه در layout.jsx: layout یک Server Component است
 * و توابع (مثل easing) از مرزِ Server→Client عبور نمی‌کنند.
 */
function PromoLenis() {
  return <ReactLenis root options={{ duration: 1.15, easing: easeOutCubic }} />;
}

export default PromoLenis;
