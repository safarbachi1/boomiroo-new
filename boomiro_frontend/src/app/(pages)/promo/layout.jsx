import NightThread from '@/components/layout/promo/NightThread';
import PromoLenis from '@/components/layout/promo/PromoLenis';

export const metadata = {
  title: 'بومیرو | امشب یک خانه منتظر توست',
  description:
    'اقامتگاه‌های بومی ایران، مستقیم از میزبانی که همان‌جا زندگی می‌کند. یک شب بمان، یک روستا سرِ پا بماند.',
  icons: { icon: '/assets/img/logo/logo.png' },
};

/**
 * لندینگ تبلیغاتی: نه ناوبری کامل، نه فوتر، نه لوگوی هدر.
 * هر لینکِ اضافه یک راه فرار از تبدیل است و عکسِ هیرو خودش نشانِ برند را دارد؛
 * پس هدر خلوت است و صفحه با پرده‌ی «سپیده» تمام می‌شود.
 */
export default function PromoLayout({ children }) {
  return (
    <div className="w-full">
      <PromoLenis />
      <NightThread />

      <main>{children}</main>
    </div>
  );
}
