'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import Icon from '@/components/ui/icon';
import { SearchIcon } from '@/icons';
import { themeFor } from '@/features/blog/theme';
import BlogPostCard from './BlogPostCard';
import BlogCategoryRail from './BlogCategoryRail';
import BlogTagCloud from './BlogTagCloud';
import BlogPager from './BlogPager';
import BlogStamp from './BlogStamp';

const toFa = value =>
  String(value ?? '')
    .split('')
    .map(ch => '۰۱۲۳۴۵۶۷۸۹'[Number(ch)] ?? ch)
    .join('');

/**
 * لندینگ بلاگ.
 *
 * محور اصلی فیلتر، دسته‌هاست — چون بک‌اند برای دسته‌ها cover_image می‌دهد،
 * یعنی قرار است به‌صورت تصویری مرور شوند، نه پیل‌های متنی صرف. مطلب اول
 * فهرست به‌صورت شاخص و بزرگ‌تر نشسته، با یک برشِ نقطه‌چین بین عکس و متن —
 * یادآور خطِ پرفراژِ بلیت، چون هر مطلب این بلاگ نهایتاً به یک رزرو ختم می‌شود.
 */
function BlogIndex({
  categories,
  tags,
  heroPost,
  posts,
  meta,
  isFiltering,
  activeCategory,
  activeTag,
  initialQuery,
  hasError,
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(initialQuery ?? '');

  useEffect(() => {
    setQuery(initialQuery ?? '');
  }, [initialQuery]);

  const buildHref = (patch = {}) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(patch).forEach(([key, value]) => {
      if (value === null || value === undefined || value === '') {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });
    if (!('page' in patch)) {
      params.delete('page');
    }
    const qs = params.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  };

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed === (initialQuery ?? '')) return undefined;

    const timer = window.setTimeout(() => {
      router.push(buildHref({ q: trimmed || null }));
    }, 450);

    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const heroAccent = heroPost
    ? themeFor(heroPost.province?.id ?? heroPost.province?.name).accent
    : null;

  return (
    <div className="bg-white pb-[64px]">
      <div className="mx-auto w-full max-w-[1120px] px-[20px] md:px-[32px]">
        {/* ───── سرصفحه ───── */}
        <header className="flex flex-col gap-[20px] pt-[28px] lg:flex-row lg:items-end lg:justify-between lg:gap-[32px] lg:pt-[40px]">
          <div className="min-w-0">
            <h1 className="text-txt-900 text-[26px] font-[700] md:text-[32px]">
              سفرنامه‌های <span className="text-brand-primary">بومیرو</span>
            </h1>
            <p className="text-txt-500 mt-[8px] text-[13px] md:text-[15px]">
              هر مطلب درباره‌ی یک جای مشخص: کِی برویم، چه ببریم، میزبانش چه انتظاری دارد.
            </p>
          </div>

          <div className="focus-within:border-brand-primary relative flex w-full shrink-0 items-center overflow-hidden rounded-[16px] border border-[#E9EFF4] bg-white transition-colors duration-200 lg:w-[340px]">
            <label htmlFor="blog-search" className="sr-only">
              جستجو در مطالب بلاگ
            </label>
            <input
              id="blog-search"
              type="search"
              value={query}
              onChange={event => setQuery(event.target.value)}
              placeholder="اسم شهر یا موضوع را بنویسید"
              className="text-txt-900 h-[48px] flex-1 border-0 bg-transparent pr-[16px] pl-[54px] text-right text-[13px] outline-none placeholder:text-[#A0AEC0]"
            />
            <span className="bg-brand-primary pointer-events-none absolute left-[6px] flex h-[36px] w-[36px] items-center justify-center rounded-[10px]">
              <Icon name={SearchIcon} className="icon-white icon-20" />
            </span>
          </div>
        </header>

        {/* ───── دسته‌ها ───── */}
        <BlogCategoryRail
          categories={categories}
          activeSlug={activeCategory}
          buildHref={slug => buildHref({ category: slug })}
        />
        <BlogTagCloud
          tags={tags}
          activeSlug={activeTag}
          buildHref={slug => buildHref({ tag: slug })}
        />

        {/* ───── مطلب شاخص ───── */}
        {!isFiltering && heroPost && (
          <Link
            href={`/blog/${heroPost.slug}`}
            className="group mt-[28px] block overflow-hidden rounded-[20px] border border-[#E9EFF4] bg-[#F7F9F8] transition-shadow duration-300 hover:shadow-[0_18px_40px_-26px_rgba(16,24,40,0.35)] focus-visible:ring-2 focus-visible:ring-[#159D9B] focus-visible:outline-none"
          >
            <div className="flex flex-col lg:flex-row-reverse lg:items-stretch">
              <div className="relative h-[220px] w-full shrink-0 overflow-hidden bg-[#EAF2F1] lg:h-auto lg:min-h-[320px] lg:w-[52%]">
                <Image
                  src={heroPost.cover_photo_url || '/assets/img/sample/sample-popup.png'}
                  alt={heroPost.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 580px"
                  className="object-cover transition-transform duration-[600ms] group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
              </div>

              {/* برشِ نقطه‌چینِ بلیت — فقط در دسکتاپ که جا برای این جزئیات هست */}
              <div className="relative hidden w-0 shrink-0 lg:block">
                <span className="blog-ticket-seam" aria-hidden="true" />
              </div>

              <div className="flex flex-1 flex-col justify-center gap-[12px] p-[22px] lg:p-[36px]">
                {heroPost.province?.name && (
                  <BlogStamp label={heroPost.province.name} color={heroAccent} />
                )}

                <h2 className="text-txt-900 text-right text-[22px] leading-[1.6] font-[700] lg:text-[30px] lg:leading-[1.5]">
                  {heroPost.title}
                </h2>

                {heroPost.sub_title && (
                  <p className="text-txt-500 text-right text-[14px] leading-[2.1] lg:text-[15px]">
                    {heroPost.sub_title}
                  </p>
                )}

                <div className="text-txt-400 mt-[6px] flex items-center gap-[8px] text-[12px]">
                  <span>{heroPost.published_at_shamsi}</span>
                </div>
              </div>
            </div>
          </Link>
        )}

        {/* ───── فهرست ───── */}
        {!hasError && (
          <>
            <h2 className="text-txt-900 mt-[40px] text-[18px] font-[700] md:text-[22px]">
              {isFiltering ? `${toFa(meta?.total ?? posts.length)} مطلب یافت شد` : 'تازه‌ترین‌ها'}
            </h2>

            <div className="mt-[16px] grid grid-cols-1 gap-[20px] md:grid-cols-2 lg:grid-cols-3">
              {posts.map(post => (
                <BlogPostCard key={post.slug} post={post} />
              ))}
            </div>
          </>
        )}

        {hasError && (
          <div className="mt-[40px] rounded-[16px] border border-dashed border-[#F3C7C2] bg-[#FDF3F2] px-[24px] py-[48px] text-center">
            <p className="text-txt-900 text-[16px] font-[700]">در دریافت مطالب مشکلی پیش آمد</p>
            <p className="text-txt-500 mt-[10px] text-[13px] leading-[2]">
              اتصال به سرور برقرار نشد. چند لحظه دیگر دوباره امتحان کنید.
            </p>
          </div>
        )}

        {!hasError && posts.length === 0 && (isFiltering || !heroPost) && (
          <div className="rounded-[16px] border border-dashed border-[#D3DBE0] bg-[#F7F9F8] px-[24px] py-[48px] text-center">
            <p className="text-txt-900 text-[16px] font-[700]">هنوز چنین مطلبی ننوشته‌ایم</p>
            <p className="text-txt-500 mt-[10px] text-[13px] leading-[2]">
              عبارت دیگری را امتحان کنید، یا فیلترها را پاک کنید.
            </p>
            <Link
              href={pathname}
              className="bg-brand-primary mt-[20px] inline-flex cursor-pointer rounded-[10px] px-[20px] py-[10px] text-[13px] font-[600] text-white transition-opacity duration-200 hover:opacity-90 focus-visible:ring-2 focus-visible:ring-[#159D9B] focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              نمایش همه‌ی مطالب
            </Link>
          </div>
        )}

        {isFiltering && meta && <BlogPager meta={meta} buildHref={page => buildHref({ page })} />}
      </div>
    </div>
  );
}

export default BlogIndex;
