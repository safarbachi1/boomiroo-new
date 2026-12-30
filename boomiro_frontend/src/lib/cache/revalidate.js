import { revalidateTag } from 'next/cache';
import { HOME_CACHE_TAGS } from '@/lib/cache/home';

/**
 * Revalidate کردن cache صفحه اصلی
 * این را می‌توانید در API routes یا server actions فراخوانی کنید
 */
export async function revalidateHomeCache() {
  Object.values(HOME_CACHE_TAGS).forEach(tag => revalidateTag(tag));
  revalidateTag('home-supplemental');
}

/**
 * Revalidate کردن فقط notifications
 */
export async function revalidateNotifications() {
  revalidateTag(HOME_CACHE_TAGS.notifications);
}

/**
 * Revalidate کردن فقط popular accommodations
 */
export async function revalidatePopularAccommodations() {
  revalidateTag(HOME_CACHE_TAGS.popularAccommodations);
}
