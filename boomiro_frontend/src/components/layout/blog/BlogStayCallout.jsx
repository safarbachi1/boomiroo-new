import Link from 'next/link';

/**
 * کاری که این بلاگ باید بکند: خواننده را از «کنجکاو درباره‌ی یک جا» به
 * «می‌خواهم آنجا بمانم» برساند. همان تیل تیره‌ای که در پرده‌ی پایانیِ promo
 * برای یک لحظه‌ی CTA استفاده شده، اینجا هم همان نقش را دارد.
 */
function BlogStayCallout({ provinceName }) {
  if (!provinceName) return null;

  return (
    <aside className="flex flex-col gap-[18px] rounded-[16px] bg-[#0E6E6D] px-[22px] py-[26px] md:flex-row md:items-center md:justify-between md:px-[32px]">
      <div className="text-right">
        <p className="text-[12px] text-white/60">این مطلب درباره‌ی کجاست</p>
        <p className="mt-[6px] text-[20px] font-[700] text-white md:text-[24px]">{provinceName}</p>
      </div>

      <Link
        href={`/accommodations?text=${encodeURIComponent(provinceName)}`}
        className="inline-flex h-[46px] shrink-0 items-center justify-center gap-[8px] rounded-[12px] bg-white px-[24px] text-[14px] font-[700] text-[#0E2B27] transition-colors duration-200 hover:bg-[#F3EDE1] focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
      >
        اقامتگاه‌های {provinceName}
        <span aria-hidden="true">←</span>
      </Link>
    </aside>
  );
}

export default BlogStayCallout;
