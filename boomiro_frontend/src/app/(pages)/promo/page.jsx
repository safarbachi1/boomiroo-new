import PromoBookingFlow from '@/components/layout/promo/PromoBookingFlow';
import PromoDawn from '@/components/layout/promo/PromoDawn';
import PromoDualProfile from '@/components/layout/promo/PromoDualProfile';
import PromoHero from '@/components/layout/promo/PromoHero';
import PromoMission from '@/components/layout/promo/PromoMission';
import PromoProblem from '@/components/layout/promo/PromoProblem';
import PromoProof from '@/components/layout/promo/PromoProof';
import PromoTrace from '@/components/layout/promo/PromoTrace';
import PromoZoneJourney from '@/components/layout/promo/PromoZoneJourney';

/**
 * روایتِ صفحه یک شب است:
 * غروب ← مسئله ← بومیرو چیست ← چطور رزرو می‌کنی ← ردِ پول ← اقلیم‌ها ← یک حساب دو نقش ← اعتماد ← سپیده.
 * فقط یک CTA در کل صفحه تکرار می‌شود: «اقامتگاه امشب را پیدا کن».
 */
export default function PromoPage() {
  return (
    <>
      <PromoHero />
      <PromoProblem />
      <PromoMission />
      <PromoBookingFlow />
      <PromoTrace />
      <PromoZoneJourney />
      <PromoDualProfile />
      <PromoProof />
      <PromoDawn />
    </>
  );
}
