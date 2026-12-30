import Link from 'next/link';

const toFa = value =>
  String(value ?? '')
    .split('')
    .map(ch => '۰۱۲۳۴۵۶۷۸۹'[Number(ch)] ?? ch)
    .join('');

function BlogPager({ meta, buildHref }) {
  const current = meta?.current_page ?? 1;
  const last = meta?.last_page ?? 1;

  if (last <= 1) return null;

  const pages = Array.from({ length: last }, (_, index) => index + 1).filter(
    page => page === 1 || page === last || Math.abs(page - current) <= 1,
  );

  return (
    <nav
      aria-label="صفحه‌بندی مطالب"
      className="mt-[32px] flex items-center justify-center gap-[6px]"
    >
      <Link
        href={buildHref(Math.max(1, current - 1))}
        aria-disabled={current === 1}
        className={`flex h-[36px] items-center justify-center rounded-[10px] border border-[#E9EFF4] px-[14px] text-[13px] font-[600] transition-colors duration-200 ${
          current === 1
            ? 'text-txt-400 pointer-events-none bg-[#F7F9F8]'
            : 'text-txt-900 bg-white hover:border-[#159D9B]'
        }`}
      >
        قبلی
      </Link>

      {pages.map((page, index) => {
        const prevPage = pages[index - 1];
        const showGap = prevPage && page - prevPage > 1;
        return (
          <span key={page} className="flex items-center gap-[6px]">
            {showGap && <span className="text-txt-400 px-[4px] text-[13px]">…</span>}
            <Link
              href={buildHref(page)}
              aria-current={page === current ? 'page' : undefined}
              className={`flex h-[36px] w-[36px] items-center justify-center rounded-[10px] text-[13px] font-[600] transition-colors duration-200 ${
                page === current
                  ? 'bg-brand-primary text-white'
                  : 'text-txt-900 border border-[#E9EFF4] bg-white hover:border-[#159D9B]'
              }`}
            >
              {toFa(page)}
            </Link>
          </span>
        );
      })}

      <Link
        href={buildHref(Math.min(last, current + 1))}
        aria-disabled={current === last}
        className={`flex h-[36px] items-center justify-center rounded-[10px] border border-[#E9EFF4] px-[14px] text-[13px] font-[600] transition-colors duration-200 ${
          current === last
            ? 'text-txt-400 pointer-events-none bg-[#F7F9F8]'
            : 'text-txt-900 bg-white hover:border-[#159D9B]'
        }`}
      >
        بعدی
      </Link>
    </nav>
  );
}

export default BlogPager;
