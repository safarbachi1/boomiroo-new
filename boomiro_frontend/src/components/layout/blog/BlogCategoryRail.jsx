import Image from 'next/image';
import Link from 'next/link';

const toFa = value =>
  String(value ?? '')
    .split('')
    .map(ch => '۰۱۲۳۴۵۶۷۸۹'[Number(ch)] ?? ch)
    .join('');

/**
 * دسته‌ها را بک‌اند با cover_image می‌دهد — یعنی قرار است تصویری دیده شوند،
 * نه پیلِ متنی. این ردیف همان چیزی است که داده اجازه‌اش را می‌دهد.
 */
function BlogCategoryRail({ categories, activeSlug, buildHref }) {
  if (!categories?.length) return null;

  return (
    <nav
      aria-label="فیلتر بر اساس دسته"
      className="scrollbar-hide mt-[20px] flex gap-[10px] overflow-x-auto pb-[4px]"
    >
      <Link
        href={buildHref(null)}
        aria-pressed={!activeSlug}
        className={`flex h-[92px] w-[92px] shrink-0 flex-col items-center justify-center gap-[4px] rounded-[14px] border text-center transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#159D9B] focus-visible:outline-none ${
          !activeSlug
            ? 'border-[#101828] bg-[#101828] text-white'
            : 'border-[#E9EFF4] bg-white text-[#101828] hover:border-[#159D9B]'
        }`}
      >
        <span className="text-[13px] font-[700]">همه</span>
      </Link>

      {categories.map(category => {
        const isActive = category.slug === activeSlug;
        return (
          <Link
            key={category.id}
            href={buildHref(category.slug)}
            aria-pressed={isActive}
            className={`group relative flex h-[92px] w-[132px] shrink-0 overflow-hidden rounded-[14px] border transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#159D9B] focus-visible:outline-none ${
              isActive ? 'border-[#159D9B]' : 'border-[#E9EFF4] hover:border-[#159D9B]'
            }`}
          >
            {category.cover_image ? (
              <Image
                src={category.cover_image}
                alt={category.name}
                fill
                sizes="132px"
                className="object-cover transition-transform duration-300 group-hover:scale-[1.06]"
              />
            ) : (
              <div className="bg-brand-primary/10 absolute inset-0" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
            <div className="relative mt-auto flex w-full flex-col items-start gap-[2px] p-[10px] text-right">
              <span className="line-clamp-1 text-[13px] font-[700] text-white">
                {category.name}
              </span>
              {typeof category.posts_count === 'number' && (
                <span className="text-[10.5px] text-white/75">
                  {toFa(category.posts_count)} مطلب
                </span>
              )}
            </div>
          </Link>
        );
      })}
    </nav>
  );
}

export default BlogCategoryRail;
