import Link from 'next/link';

function BlogTagCloud({ tags, activeSlug, buildHref }) {
  if (!tags?.length) return null;

  return (
    <div className="mt-[14px] flex flex-wrap items-center gap-[8px]">
      <span className="text-txt-400 text-[12px]">برچسب‌ها:</span>
      {tags.map(tag => {
        const isActive = tag.slug === activeSlug;
        return (
          <Link
            key={tag.id}
            href={buildHref(isActive ? null : tag.slug)}
            aria-pressed={isActive}
            className={`rounded-full border px-[10px] py-[4px] text-[12px] transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[#159D9B] focus-visible:outline-none ${
              isActive
                ? 'border-[#159D9B] bg-[#159D9B] text-white'
                : 'text-txt-500 border-[#E9EFF4] bg-white hover:border-[#159D9B]'
            }`}
          >
            #{tag.name}
          </Link>
        );
      })}
    </div>
  );
}

export default BlogTagCloud;
