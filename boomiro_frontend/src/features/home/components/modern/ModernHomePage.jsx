import Link from 'next/link';
import ModernNavbar from './ModernNavbar';
import PromoBanner from '@/components/ui/banner/PromoBanner';
import { Searchbar } from '@/components/ui/searchbar';
import HeroImagePreload from '../HeroImagePreload';
import ModernCarousel from './ModernCarousel';
import ModernHeroParallax from './ModernHeroParallax';
import ModernHostCalculator from './ModernHostCalculator';
import ModernFooter from './ModernFooter';
import {
  MapPin,
  Sparkles,
  Zap,
  Flame,
  Compass,
  ShieldCheck,
  Headphones,
  CalendarCheck,
  BadgePercent,
  ArrowLeft,
  Star,
} from 'lucide-react';

const FALLBACK_HERO = '/assets/img/background/home-static-desktop.jpg';

const toFa = (v) => String(v ?? '').replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
const fmtPrice = (n) => {
  const num = Number(n);
  if (!num || Number.isNaN(num)) return 'مشاهده قیمت';
  return `${toFa(Math.round(num).toLocaleString('en-US'))} تومان`;
};
const ensureHttps = (url) => {
  if (!url || typeof url !== 'string') return '';
  const cleaned = url.startsWith('http')
    ? url
    : `https://panel.boomiro.com/${url.replace(/^\/+/, '')}`;
  return cleaned.replace(/^http:/, 'https:');
};

function pickBanner(banner) {
  const item = Array.isArray(banner) ? banner[0] : banner;
  return {
    desktop: ensureHttps(item?.image_desktop || item?.image || '') || FALLBACK_HERO,
    title: item?.title || 'بومیرو، مثل خونه خودته',
  };
}

function getAccomImage(item) {
  return (
    ensureHttps(
      item?.main_image?.url ||
        item?.main_image ||
        item?.images?.[0]?.url ||
        item?.images?.[0]?.path ||
        '',
    ) || FALLBACK_HERO
  );
}

function buildProvincePhotoMap(homeInfoData) {
  const map = {};
  const pool = [];
  const lists = [
    homeInfoData?.north_accommodations,
    homeInfoData?.south_accommodations,
    homeInfoData?.instant_bookings,
    homeInfoData?.amazing_discounts,
  ];
  for (const list of lists) {
    if (!Array.isArray(list)) continue;
    for (const a of list) {
      const img = getAccomImage(a);
      if (img && img !== FALLBACK_HERO) {
        pool.push(img);
        const prov = (a?.province?.name || a?.province_name || '').trim();
        if (prov && !map[prov]) {
          map[prov] = img;
        }
      }
    }
  }
  return { map, pool };
}

function ModernAccomCard({ item }) {
  const img = getAccomImage(item);
  const loc =
    [item?.city?.name || item?.city_name, item?.province?.name || item?.province_name]
      .filter(Boolean)
      .join('، ') || 'ایران';
  const price = item?.min_price ?? item?.base_price ?? item?.price_per_night ?? item?.price ?? 0;
  const discount = Number(item?.discount_percent ?? item?.discount ?? 0);
  const rating = Number(item?.average_rating ?? item?.rating ?? 0);
  const isInstant = Boolean(item?.is_instant_booking || item?.instant_booking);
  const rooms = item?.rooms_count ?? item?.rooms?.length ?? 0;

  return (
    <Link
      href={`/accommodations/${item.id}`}
      className="group flex h-full w-[274px] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-3xl border border-[#E7E5E4] bg-white shadow-[0_6px_20px_-12px_rgba(15,61,62,0.14)] transition-all duration-200 hover:-translate-y-1 hover:border-[#D99B26]/65 hover:shadow-[0_18px_36px_-14px_rgba(15,61,62,0.24)]"
    >
      <div>
        <div className="relative h-40 w-full overflow-hidden bg-[#0F3D3E]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={img}
            alt={item?.name || 'اقامتگاه بومیرو'}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
          <div className="absolute top-2.5 right-2.5 flex flex-wrap gap-1">
            {isInstant ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#062122]/90 px-2 py-0.5 text-[10px] font-black text-[#F0B849] backdrop-blur">
                <Zap className="h-3 w-3" /> رزرو فوری
              </span>
            ) : null}
            {discount > 0 ? (
              <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[10px] font-black text-white">
                {toFa(discount)}٪ تخفیف
              </span>
            ) : null}
          </div>
          <span className="absolute right-2.5 bottom-2 inline-flex items-center gap-1 rounded-lg bg-black/55 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur">
            <MapPin className="h-3 w-3 text-[#F0B849]" /> {loc}
          </span>
        </div>

        <div className="space-y-1 p-3">
          <h3 className="truncate text-sm font-black text-[#0F172A]">{item?.name}</h3>
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
            {rooms > 0 ? <span>{toFa(rooms)} اتاق</span> : null}
            {item?.max_capacity ? <span>• تا {toFa(item.max_capacity)} مهمان</span> : null}
            {rating > 0 ? (
              <span className="inline-flex items-center gap-0.5 font-black text-[#C4841D] tabular-nums">
                • <Star className="h-3 w-3 fill-[#D99B26] text-[#D99B26]" />
                {toFa(rating.toFixed(1))}
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-[#E7E5E4]/80 px-3 py-2.5">
        <span className="text-xs font-black whitespace-nowrap text-[#0F3D3E] tabular-nums sm:text-sm">
          {fmtPrice(price)}
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] font-extrabold whitespace-nowrap text-[#146356] transition-transform group-hover:-translate-x-1">
          مشاهده <ArrowLeft className="h-3 w-3" />
        </span>
      </div>
    </Link>
  );
}

function ModernTourCard({ item, dark = false }) {
  const img =
    ensureHttps(
      item?.main_image?.url || item?.main_image || item?.images?.[0]?.url || '',
    ) || FALLBACK_HERO;
  const originName = item?.origin_city?.name || item?.origin_city || 'تور گردشگری';

  return (
    <Link
      href={`/tours/${item.id}`}
      className={`group flex h-full w-[274px] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-3xl border transition-all duration-200 hover:-translate-y-1 ${
        dark
          ? 'border-white/15 bg-white/[0.07] text-white backdrop-blur hover:border-[#F0B849]/65'
          : 'border-[#E7E5E4] bg-white text-[#0F172A] shadow-sm hover:border-[#D99B26]/65 hover:shadow-lg'
      }`}
    >
      <div>
        <div className="relative h-36 w-full overflow-hidden bg-[#0F3D3E]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={img}
            alt={item?.title || 'تور بومیرو'}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          {item?.remaining_capacity != null ? (
            <span className="absolute top-2.5 right-2.5 rounded-full bg-[#D99B26] px-2.5 py-0.5 text-[10px] font-black text-[#062122]">
              {toFa(item.remaining_capacity)} ظرفیت
            </span>
          ) : null}
        </div>
        <div className="space-y-1 p-3">
          <h3 className="truncate text-sm font-black">{item?.title}</h3>
          <p className={`truncate text-[11px] font-semibold ${dark ? 'text-white/70' : 'text-slate-500'}`}>
            مبدا: {originName}
          </p>
        </div>
      </div>

      <div
        className={`flex items-center justify-between border-t px-3 py-2.5 ${
          dark ? 'border-white/10' : 'border-[#E7E5E4]/80'
        }`}
      >
        <span
          className={`text-xs font-black whitespace-nowrap tabular-nums sm:text-sm ${
            dark ? 'text-[#F0B849]' : 'text-[#0F3D3E]'
          }`}
        >
          {fmtPrice(item?.base_price)}
        </span>
        <span
          className={`shrink-0 rounded-xl px-3 py-1 text-[11px] font-black whitespace-nowrap ${
            dark ? 'bg-white text-[#062122]' : 'bg-[#0F3D3E] text-white'
          }`}
        >
          مشاهده
        </span>
      </div>
    </Link>
  );
}


const PROVINCE_LANDMARKS = [
  { match: 'گیلان', src: '/assets/img/provinces/gilan.webp' },
  { match: 'مازندران', src: '/assets/img/provinces/mazandaran.webp' },
  { match: 'گلستان', src: '/assets/img/provinces/golestan.svg' },
  { match: 'بوشهر', src: '/assets/img/provinces/bushehr.webp' },
  { match: 'خوزستان', src: '/assets/img/provinces/khuzestan.webp' },
  { match: 'سیستان', src: '/assets/img/provinces/sistan.webp' },
  { match: 'خراسان', src: '/assets/img/provinces/mashhad.webp' },
  { match: 'مشهد', src: '/assets/img/provinces/mashhad.webp' },
];

function getProvinceLandmark(name = '', fallback = '') {
  const n = String(name || '');
  for (const item of PROVINCE_LANDMARKS) {
    if (n.includes(item.match)) return item.src;
  }
  return fallback || FALLBACK_HERO;
}

export default function ModernHomePage({
  bannerRes,
  announcementsData,
  homeInfoData,
  footerLinks,
  searchbarData,
}) {
  const hero = pickBanner(bannerRes);
  const stats = Array.isArray(homeInfoData?.home_stats) ? homeInfoData.home_stats : [];
  const accomStat = stats.find((s) => s.key === 'accommodations');
  const hasBanner =
    Boolean(homeInfoData?.advertisements_banner?.image_desktop) ||
    Boolean(homeInfoData?.advertisements_banner?.image_mobile);
  const { map: provincePhotos, pool: photoPool } = buildProvincePhotoMap(homeInfoData);

  const quickNav = [
    { href: '#discounts-sec', label: 'تخفیف‌های سفرانگیز', icon: Flame },
    { href: '#north-sec', label: 'اقامتگاه‌های شمال', icon: MapPin },
    { href: '#instant-sec', label: 'رزرو فوری', icon: Zap },
    { href: '#tours-sec', label: 'تورهای فعال', icon: Compass },
    { href: '#south-sec', label: 'اقامتگاه‌های جنوب', icon: Sparkles },
    { href: '#featured-sec', label: 'سفر رویایی', icon: Star },
    { href: '#host-sec', label: 'بوم‌بان شوید', icon: CalendarCheck },
    { href: '#mag-sec', label: 'مجله بومیرو', icon: BadgePercent },
  ];

  const trustItems = [
    { icon: ShieldCheck, title: 'ضمانت تحویل', desc: 'تطابق کامل با تصاویر' },
    { icon: Headphones, title: 'پشتیبانی ۲۴/۷', desc: 'همراه شما در سفر' },
    { icon: Zap, title: 'رزرو فوری و امن', desc: 'درگاه‌های معتبر بانکی' },
    { icon: BadgePercent, title: 'بهترین قیمت', desc: 'تخفیف‌های فصلی' },
  ];

  const popularChips = (homeInfoData?.popular_provinces || []).slice(0, 5);

  return (
    <div className="modern-theme min-h-screen w-full bg-[#FAF8F5] text-[#0F172A]">
      <HeroImagePreload banner={bannerRes} />
      <PromoBanner banner={homeInfoData?.advertisements_banner} />

      <ModernNavbar hasBanner={hasBanner} />

      <main className="w-full overflow-x-clip">
        <ModernHeroParallax imageSrc={hero.desktop}>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#F0B849]/40 bg-[#062122]/55 px-4 py-1 text-xs font-bold text-white shadow-lg backdrop-blur-md">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              <span>
                {accomStat
                  ? `بیش از ${toFa(accomStat.count)} اقامتگاه تاییدشده • ضمانت تحویل و پشتیبانی ۲۴/۷`
                  : 'بومیرو • رزرو آنلاین اقامتگاه بوم‌گردی، ویلا و تور'}
              </span>
            </div>

            <h1
              className="mx-auto max-w-4xl text-3xl leading-[1.3] font-black text-white sm:text-5xl"
              style={{ textShadow: '0 4px 22px rgba(6,33,34,0.65)' }}
            >
              ایران را مثل <span className="text-[#F0B849]">خانه‌ات</span> تجربه کن
            </h1>
            <p
              className="mx-auto mt-2.5 max-w-2xl text-sm font-medium text-white/95 sm:text-base"
              style={{ textShadow: '0 2px 10px rgba(6,33,34,0.55)' }}
            >
              {hero.title} — رزرو آنلاین بوم‌گردی‌های اصیل، کلبه‌های جنگلی، ویلاهای ساحلی و تورها
            </p>

            {/* Snug Frosted Search Dock (zero clunky extra white padding) */}
            <div className="mx-auto mt-6 flex w-full max-w-[560px] items-center justify-center rounded-[26px] border border-white/40 bg-white/20 p-2 shadow-[0_24px_60px_-14px_rgba(6,33,34,0.55)] backdrop-blur-xl">
              <div className="flex w-full items-center justify-center">
                <Searchbar prefetchedData={searchbarData} />
              </div>
            </div>

            {/* Quick destination pills under search */}
            {popularChips.length > 0 ? (
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <span className="text-[11px] font-bold text-white/80">مقاصد محبوب:</span>
                {popularChips.map((p) => (
                  <Link
                    key={p.id || p.name}
                    href={`/accommodations?province=${encodeURIComponent(p.name || '')}`}
                    className="rounded-full border border-white/25 bg-[#062122]/45 px-3 py-1 text-[11px] font-bold text-white backdrop-blur transition hover:border-[#F0B849] hover:bg-[#F0B849] hover:text-[#062122]"
                  >
                    {p.name}
                  </Link>
                ))}
              </div>
            ) : null}

            {/* Crisp compact trust pills */}
            <div className="mx-auto mt-7 grid max-w-4xl grid-cols-2 gap-2.5 sm:grid-cols-4">
              {trustItems.map((t) => {
                const IconComp = t.icon;
                return (
                  <div
                    key={t.title}
                    className="flex items-center gap-2 rounded-2xl border border-white/20 bg-[#062122]/55 px-3 py-2 text-right backdrop-blur-md"
                  >
                    <IconComp className="h-4 w-4 shrink-0 text-[#F0B849]" />
                    <div className="min-w-0">
                      <div className="truncate text-[11px] font-black text-white">{t.title}</div>
                      <div className="truncate text-[10px] text-white/75">{t.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>
        </ModernHeroParallax>

        <div className="relative z-[10] -mt-6 rounded-t-[24px] bg-[#FAF8F5] shadow-[0_-14px_40px_rgba(6,33,34,0.18)] sm:-mt-8 sm:rounded-t-[30px]">
        {/* Compact Sticky Quick Nav */}
        <section className="sticky top-[68px] z-30 rounded-t-[24px] border-b border-[#E7E5E4] bg-white/95 shadow-sm backdrop-blur-md sm:rounded-t-[30px]">
          <div className="modern-h-scroll mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-2.5 sm:px-6 lg:px-8">
            {quickNav.map((item) => {
              const IconComp = item.icon;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-2xl border border-[#E7E5E4] bg-[#FAF8F5] px-3 py-1.5 text-xs font-extrabold whitespace-nowrap text-[#0F172A] transition hover:border-[#0F3D3E] hover:bg-[#0F3D3E] hover:text-white"
                >
                  <IconComp className="h-3.5 w-3.5 text-[#D99B26]" />
                  <span>{item.label}</span>
                </a>
              );
            })}
          </div>
        </section>

        {/* Announcements (tight spacing) */}
        {announcementsData?.length > 0 ? (
          <section className="mx-auto max-w-7xl px-4 pt-5 pb-2 sm:px-6 lg:px-8">
            <ModernCarousel
              scrollStep={300}
              header={
                <h2 className="text-base font-black text-[#0F172A] sm:text-lg">
                  جدیدترین اطلاعیه‌های بومیرو
                </h2>
              }
            >
              {announcementsData.map((a, idx) => (
                <div
                  key={a?.id || idx}
                  className="w-[285px] shrink-0 snap-start rounded-2xl border border-[#E7E5E4] bg-white px-4 py-3 shadow-sm transition hover:border-[#146356]/40"
                >
                  <div className="mb-1 inline-flex rounded-full bg-[#E6F4F1] px-2 py-0.5 text-[10px] font-black text-[#0F3D3E]">
                    اطلاعیه
                  </div>
                  <h3 className="line-clamp-1 text-xs font-black text-[#0F172A]">
                    {a?.title || a?.subject}
                  </h3>
                  {a?.description || a?.message ? (
                    <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-500">
                      {a?.description || a?.message}
                    </p>
                  ) : null}
                </div>
              ))}
            </ModernCarousel>
          </section>
        ) : null}

        {/* Popular Provinces with REAL Boomiro City/Province Photography */}
        {homeInfoData?.popular_provinces?.length > 0 ? (
          <section className="mx-auto max-w-7xl px-4 pt-4 pb-5 sm:px-6 lg:px-8">
            <ModernCarousel
              scrollStep={240}
              endCard={{
                href: '/accommodations',
                title: 'همه مقاصد ایران',
                buttonLabel: 'مشاهده همه',
                image: photoPool[0] || hero.desktop,
                widthClass: 'w-[200px] sm:w-[220px]',
              }}
              header={
                <div>
                  <span className="text-[11px] font-extrabold text-[#C4841D]">
                    سفر به محبوب‌ترین استان‌ها
                  </span>
                  <h2 className="text-xl font-black text-[#0F172A] sm:text-2xl">
                    مقاصد پرطرفدار ایران
                  </h2>
                </div>
              }
              action={
                <Link
                  href="/accommodations"
                  className="ml-1 inline-flex items-center gap-1 text-xs font-extrabold text-[#0F3D3E] hover:text-[#146356]"
                >
                  مشاهده همه <ArrowLeft className="h-3.5 w-3.5" />
                </Link>
              }
            >
              {homeInfoData.popular_provinces.map((p, idx) => {
                const landmarkSrc = getProvinceLandmark(
                  p?.name,
                  provincePhotos[p?.name] || photoPool[idx % Math.max(photoPool.length, 1)] || FALLBACK_HERO,
                );
                return (
                  <Link
                    key={p.id || p.name}
                    href={`/accommodations?province=${encodeURIComponent(p.name || '')}`}
                    className="group flex shrink-0 snap-start items-center gap-3 rounded-2xl border border-transparent bg-white p-1.5 pl-4 shadow-[0_2px_10px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#129B98]/35 hover:shadow-md"
                  >
                    <div className="h-[92px] w-[92px] shrink-0 overflow-hidden rounded-2xl bg-[#E6F4F1] sm:h-[104px] sm:w-[104px]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={landmarkSrc}
                        alt={p.name || 'مقصد گردشگری'}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="min-w-[84px] text-right">
                      <div className="text-[11px] font-medium text-slate-500">اقامتگاه در</div>
                      <div className="mt-0.5 text-sm font-black text-[#0F172A] sm:text-base">
                        {p.name}
                      </div>
                      <div className="mt-1 text-[11px] font-semibold text-slate-500 tabular-nums">
                        {toFa(p.accommodations_count || 0)} اقامتگاه
                      </div>
                    </div>
                  </Link>
                );
              })}
            </ModernCarousel>
          </section>
        ) : null}

        {/* Amazing Discounts */}
        {homeInfoData?.amazing_discounts?.length > 0 ? (
          <section
            id="discounts-sec"
            className="relative my-6 overflow-hidden bg-gradient-to-l from-[#FFF1B8] via-[#FFEA9E] to-[#FFE07D] py-8 sm:py-9"
          >
            {/* Traditional Persian Eslimi (arabesque vine & toranj) SVG pattern */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14]"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <pattern
                  id="boomiro-eslimi-tile"
                  width="120"
                  height="120"
                  patternUnits="userSpaceOnUse"
                >
                  <g fill="none" stroke="#92400E" strokeWidth="1.25" strokeLinecap="round">
                    {/* Flowing arabesque vine curves */}
                    <path d="M0 60 C20 20, 40 20, 60 60 C80 100, 100 100, 120 60" />
                    <path d="M0 60 C20 100, 40 100, 60 60 C80 20, 100 20, 120 60" />
                    <path d="M60 0 C20 20, 20 40, 60 60 C100 80, 100 100, 60 120" />
                    <path d="M60 0 C100 20, 100 40, 60 60 C20 80, 20 100, 60 120" />
                    {/* Central Toranj medallion */}
                    <path d="M60 40 C68 48, 72 54, 72 60 C72 66, 68 72, 60 80 C52 72, 48 66, 48 60 C48 54, 52 48, 60 40 Z" />
                    <path d="M40 60 C48 52, 54 48, 60 48 C66 48, 72 52, 80 60 C72 68, 66 72, 60 72 C54 72, 48 68, 40 60 Z" />
                    <circle cx="60" cy="60" r="5" />
                    {/* Corner Eslimi buds */}
                    <path d="M0 0 C12 2, 18 8, 20 20 C8 18, 2 12, 0 0 Z" />
                    <path d="M120 0 C108 2, 102 8, 100 20 C112 18, 118 12, 120 0 Z" />
                    <path d="M0 120 C12 118, 18 112, 20 100 C8 102, 2 108, 0 120 Z" />
                    <path d="M120 120 C108 118, 102 112, 100 100 C112 102, 118 108, 120 120 Z" />
                  </g>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#boomiro-eslimi-tile)" />
            </svg>
            <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <ModernCarousel
                endCard={{
                  href: '/accommodations',
                  title: 'تخفیف‌های سفرانگیز',
                  buttonLabel: 'مشاهده همه',
                  image: ensureHttps(homeInfoData.amazing_discounts[0]?.main_image?.url || homeInfoData.amazing_discounts[0]?.main_image || '') || hero.desktop,
                }}
                header={
                  <div className="text-[#062122]">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#062122] px-2.5 py-0.5 text-[10px] font-black text-[#FDE68A]">
                      <Flame className="h-3 w-3" /> فرصت ویژه
                    </span>
                    <h2 className="mt-1.5 text-xl font-black text-[#062122] sm:text-2xl">
                      تخفیف‌های سفرانگیز
                    </h2>
                  </div>
                }
                action={
                  <Link
                    href="/accommodations"
                    className="ml-1 rounded-xl bg-[#062122] px-3.5 py-1.5 text-[11px] font-black text-white shadow-sm transition hover:bg-[#0F3D3E]"
                  >
                    مشاهده همه ←
                  </Link>
                }
              >
                {homeInfoData.amazing_discounts.map((a) => (
                  <ModernAccomCard key={a.id} item={a} />
                ))}
              </ModernCarousel>
            </div>
          </section>
        ) : null}

        {/* North Accommodations */}
        {homeInfoData?.north_accommodations?.length > 0 ? (
          <section id="north-sec" className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
            <ModernCarousel
              endCard={{
                href: '/accommodations?text=' + encodeURIComponent('شمال'),
                title: 'اقامتگاه‌های شمال',
                buttonLabel: 'مشاهده همه',
                image: ensureHttps(homeInfoData.north_accommodations[0]?.main_image?.url || homeInfoData.north_accommodations[0]?.main_image || '') || hero.desktop,
              }}
              header={
                <div>
                  <span className="text-[11px] font-extrabold text-[#146356]">
                    گیلان، مازندران و گلستان
                  </span>
                  <h2 className="text-xl font-black text-[#0F172A] sm:text-2xl">
                    اقامتگاه‌های شمال
                  </h2>
                </div>
              }
              action={
                <Link href={`/accommodations?text=${encodeURIComponent('شمال')}`} className="ml-1 inline-flex items-center gap-1 text-xs font-extrabold text-[#0F3D3E]">
                  مشاهده همه <ArrowLeft className="h-3.5 w-3.5" />
                </Link>
              }
            >
              {homeInfoData.north_accommodations.map((a) => (
                <ModernAccomCard key={a.id} item={a} />
              ))}
            </ModernCarousel>
          </section>
        ) : null}

        {/* Instant Bookings */}
        {homeInfoData?.instant_bookings?.length > 0 ? (
          <section id="instant-sec" className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
            <div className="rounded-[2rem] border border-[#0F3D3E]/15 bg-[#E6F4F1] p-5 sm:p-6">
              <ModernCarousel
                endCard={{
                  href: '/accommodations?instant_reserve=1',
                  title: 'رزرو فوری',
                  buttonLabel: 'مشاهده همه',
                  image: ensureHttps(homeInfoData.instant_bookings[0]?.main_image?.url || homeInfoData.instant_bookings[0]?.main_image || '') || hero.desktop,
                }}
                header={
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#0F3D3E] px-2.5 py-0.5 text-[10px] font-black text-[#F0B849]">
                      <Zap className="h-3 w-3" /> بدون نیاز به تایید میزبان
                    </span>
                    <h2 className="mt-1 text-xl font-black text-[#0F172A] sm:text-2xl">
                      رزرو فوری اقامتگاه‌های سراسر کشور
                    </h2>
                  </div>
                }
              >
                {homeInfoData.instant_bookings.map((a) => (
                  <ModernAccomCard key={a.id} item={a} />
                ))}
              </ModernCarousel>
            </div>
          </section>
        ) : null}

        {/* Latest Tours — Turquoise Green with Traditional Iranian Geometric Pattern */}
        {homeInfoData?.latest_tours?.length > 0 ? (
          <section
            id="tours-sec"
            className="relative my-6 overflow-hidden bg-gradient-to-l from-[#0C8380] via-[#14A39F] to-[#0E8E8B] py-10 text-white"
          >
            {/* Traditional Persian geometric SVG pattern overlay (Shamseh + diamond lattice) */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14]"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <pattern
                  id="boomiro-persian-tile"
                  width="88"
                  height="88"
                  patternUnits="userSpaceOnUse"
                >
                  <g fill="none" stroke="#FFFFFF" strokeWidth="1.2">
                    <path d="M44 6 L54 20 L70 18 L68 34 L82 44 L68 54 L70 70 L54 68 L44 82 L34 68 L18 70 L20 54 L6 44 L20 34 L18 18 L34 20 Z" />
                    <circle cx="44" cy="44" r="9" />
                    <path d="M44 31 L57 44 L44 57 L31 44 Z" />
                    <path d="M0 0 L18 18 M88 0 L70 18 M0 88 L18 70 M88 88 L70 70" />
                    <path d="M44 0 L44 6 M44 82 L44 88 M0 44 L6 44 M82 44 L88 44" />
                    <path d="M0 16 L16 0 M72 0 L88 16 M0 72 L16 88 M72 88 L88 72" />
                  </g>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#boomiro-persian-tile)" />
            </svg>
            <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <ModernCarousel
                dark
                endCard={{
                  href: '/tours',
                  title: 'جدیدترین تورها',
                  buttonLabel: 'مشاهده همه تورها',
                  image: ensureHttps(homeInfoData.latest_tours[0]?.main_image?.url || homeInfoData.latest_tours[0]?.main_image || '') || hero.desktop,
                }}
                header={
                  <div>
                    <span className="inline-flex items-center gap-1 rounded-full border border-white/30 bg-white/15 px-2.5 py-0.5 text-[10px] font-black text-white backdrop-blur-sm">
                      <Compass className="h-3 w-3" /> همراه با لیدر محلی و بیمه سفر
                    </span>
                    <h2 className="mt-1.5 text-xl font-black text-white drop-shadow-sm sm:text-2xl">
                      جدیدترین تورهای بومیرو
                    </h2>
                  </div>
                }
                action={
                  <Link
                    href="/tours"
                    className="ml-1 inline-flex items-center gap-1 text-xs font-extrabold text-white/95 transition hover:text-[#FFE082]"
                  >
                    مشاهده همه تورها <ArrowLeft className="h-3.5 w-3.5" />
                  </Link>
                }
              >
                {homeInfoData.latest_tours.map((t) => (
                  <ModernTourCard key={t.id} item={t} />
                ))}
              </ModernCarousel>
            </div>
          </section>
        ) : null}

        {/* South Accommodations */}
        {homeInfoData?.south_accommodations?.length > 0 ? (
          <section id="south-sec" className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
            <ModernCarousel
              endCard={{
                href: '/accommodations?text=' + encodeURIComponent('جنوب'),
                title: 'اقامتگاه‌های جنوب',
                buttonLabel: 'مشاهده همه',
                image: ensureHttps(homeInfoData.south_accommodations[0]?.main_image?.url || homeInfoData.south_accommodations[0]?.main_image || '') || hero.desktop,
              }}
              header={
                <div>
                  <span className="text-[11px] font-extrabold text-[#C4841D]">
                    هرمزگان، بوشهر و جنوب ایران
                  </span>
                  <h2 className="text-xl font-black text-[#0F172A] sm:text-2xl">
                    اقامتگاه‌های جنوب
                  </h2>
                </div>
              }
              action={
                <Link href={`/accommodations?text=${encodeURIComponent('جنوب')}`} className="ml-1 inline-flex items-center gap-1 text-xs font-extrabold text-[#0F3D3E]">
                  مشاهده همه <ArrowLeft className="h-3.5 w-3.5" />
                </Link>
              }
            >
              {homeInfoData.south_accommodations.map((a) => (
                <ModernAccomCard key={a.id} item={a} />
              ))}
            </ModernCarousel>
          </section>
        ) : null}

        {/* Live Stats + Host Income Calculator */}
        <section id="host-sec" className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
          {stats.length > 0 ? (
            <div className="grid grid-cols-2 gap-3.5 md:grid-cols-4">
              {stats.map((s) => (
                <div key={s.key || s.title} className="rounded-3xl border border-[#E7E5E4] bg-white p-4 text-center shadow-sm">
                  <div className="text-2xl font-black text-[#0F3D3E] tabular-nums sm:text-3xl">
                    {s.suffix || ''}
                    {toFa(s.count)}
                  </div>
                  <div className="mt-0.5 text-xs font-bold text-slate-600">{s.title}</div>
                </div>
              ))}
            </div>
          ) : null}

          <ModernHostCalculator />
        </section>

        {/* Featured Tours */}
        {homeInfoData?.featured_tours?.length > 0 ? (
          <section id="featured-sec" className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
            <ModernCarousel
              endCard={{
                href: '/tours',
                title: 'تورهای منتخب بومیرو',
                buttonLabel: 'مشاهده همه تورها',
                image: ensureHttps(homeInfoData.featured_tours[0]?.main_image?.url || homeInfoData.featured_tours[0]?.main_image || '') || hero.desktop,
              }}
              header={
                <div>
                  <span className="text-[11px] font-extrabold text-[#146356]">منتخب تیم بومیرو</span>
                  <h2 className="text-xl font-black text-[#0F172A] sm:text-2xl">
                    پیشنهادهای یک سفر رویایی و دلپذیر
                  </h2>
                </div>
              }
              action={
                <Link href="/tours" className="ml-1 inline-flex items-center gap-1 text-xs font-extrabold text-[#0F3D3E]">
                  مشاهده همه <ArrowLeft className="h-3.5 w-3.5" />
                </Link>
              }
            >
              {homeInfoData.featured_tours.map((t) => (
                <ModernTourCard key={t.id} item={t} />
              ))}
            </ModernCarousel>
          </section>
        ) : null}

        {/* Reviews & Magazine */}
        <section id="mag-sec" className="mx-auto max-w-7xl space-y-7 px-4 py-6 pb-8 sm:px-6 lg:px-8">
          {homeInfoData?.companion_reviews?.length > 0 ? (
            <ModernCarousel
              scrollStep={300}
              header={
                <div>
                  <span className="text-[11px] font-extrabold text-[#C4841D]">تجربه واقعی مهمانان</span>
                  <h2 className="text-xl font-black text-[#0F172A] sm:text-2xl">
                    نظر همراهان بومیرو
                  </h2>
                </div>
              }
            >
              {homeInfoData.companion_reviews.map((r) => (
                <article key={r.id} className="flex w-[285px] shrink-0 snap-start flex-col justify-between rounded-3xl border border-[#E7E5E4] bg-white p-4 shadow-sm">
                  <div>
                    <div className="mb-1.5 flex items-center gap-0.5 text-[#D99B26]">
                      {Array.from({ length: Math.max(1, Math.min(5, Number(r.rating || 5))) }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-[#D99B26]" />
                      ))}
                    </div>
                    <p className="line-clamp-3 text-xs leading-6 text-slate-700">«{r.comment}»</p>
                  </div>
                  <div className="mt-3 flex items-center gap-2 border-t border-[#E7E5E4] pt-2.5">
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E6F4F1] text-xs font-black text-[#0F3D3E]">
                      {(r.name || 'م')[0]}
                    </div>
                    <span className="text-xs font-extrabold text-[#0F172A]">{r.name}</span>
                  </div>
                </article>
              ))}
            </ModernCarousel>
          ) : null}

          {homeInfoData?.latest_posts?.length > 0 ? (
            <ModernCarousel
              endCard={{
                href: '/blog',
                title: 'مجله گردشگری بومیرو',
                buttonLabel: 'همه مطالب',
                image: ensureHttps(homeInfoData.latest_posts[0]?.cover_photo_url || homeInfoData.latest_posts[0]?.cover_photo_path || '') || FALLBACK_HERO,
              }}
              header={
                <div>
                  <span className="text-[11px] font-extrabold text-[#146356]">الهام برای سفر بعدی</span>
                  <h2 className="text-xl font-black text-[#0F172A] sm:text-2xl">
                    مجله گردشگری بومیرو
                  </h2>
                </div>
              }
              action={
                <Link href="/blog" className="ml-1 inline-flex items-center gap-1 text-xs font-extrabold text-[#0F3D3E]">
                  مشاهده همه مقالات <ArrowLeft className="h-3.5 w-3.5" />
                </Link>
              }
            >
              {homeInfoData.latest_posts.map((p) => (
                <Link key={p.id || p.slug} href={`/blog/${p.slug}`} className="group flex h-[272px] w-[270px] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-3xl border border-[#E7E5E4] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                  <div>
                    <div className="h-36 w-full overflow-hidden bg-[#0F3D3E]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={ensureHttps(p.cover_photo_url || p.cover_photo_path) || FALLBACK_HERO}
                        alt={p.photo_alt_text || p.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="space-y-1 p-3">
                      <span className="text-[10px] font-extrabold text-[#C4841D]">{p.published_at_shamsi || 'مجله بومیرو'}</span>
                      <h3 className="line-clamp-2 h-10 text-xs leading-5 font-black text-[#0F172A]">{p.title}</h3>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1 px-3 pb-3 text-[11px] font-extrabold text-[#146356]">
                    ادامه مطلب <ArrowLeft className="h-3 w-3" />
                  </div>
                </Link>
              ))}
            </ModernCarousel>
          ) : null}
        </section>
        </div>
      </main>

      <ModernFooter prefetchedData={footerLinks} />
    </div>
  );
}
