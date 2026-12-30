import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import AccommodationCard from '@/components/ui/card/AccommodationCard';
import TourCard from '@/components/ui/card/TourCard';
import BlogArticleBody from '@/components/layout/blog/BlogArticleBody';
import BlogPostCard from '@/components/layout/blog/BlogPostCard';
import BlogReadingProgress from '@/components/layout/blog/BlogReadingProgress';
import BlogShare from '@/components/layout/blog/BlogShare';
import BlogStamp from '@/components/layout/blog/BlogStamp';
import BlogStayCallout from '@/components/layout/blog/BlogStayCallout';
import { getBlogPost } from '@/lib/server/actions/blog';
import { themeFor } from '@/features/blog/theme';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { postRes } = await getBlogPost(slug, {
    include_related: 0,
    include_accommodations: 0,
    include_tours: 0,
    include_province_posts: 0,
  });
  const post = postRes?.post;

  if (!post) {
    return { title: 'مطلب پیدا نشد' };
  }

  return {
    title: post.seo?.title || `${post.title} | بلاگ بومیرو`,
    description: post.seo?.description || post.sub_title,
    keywords: post.seo?.keywords,
  };
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const { postRes, postErr } = await getBlogPost(slug);

  if (postErr?.status === 404 || !postRes?.post) {
    notFound();
  }

  const {
    post,
    related_posts: relatedPosts,
    province_posts: provincePosts,
    top_accommodations: topAccommodations,
  } = postRes;
  const topTours = postRes.top_tours ?? (postRes.top_tour ? [postRes.top_tour] : []);

  const accent = themeFor(post.province?.id ?? post.province?.name).accent;

  return (
    <div className="bg-white pb-[56px]">
      <BlogReadingProgress />

      <div className="mx-auto w-full max-w-[1120px] px-[20px] md:px-[32px]">
        {/* مسیر */}
        <nav aria-label="مسیر صفحه" className="flex items-center gap-[6px] pt-[20px] text-[12px]">
          <Link
            href="/blog"
            className="text-txt-400 hover:text-txt-900 transition-colors duration-200"
          >
            بلاگ
          </Link>
          <span className="text-[#D3DBE0]">/</span>
          <span className="text-txt-500">{post.province?.name || post.categories?.[0]?.name}</span>
        </nav>

        <article className="mt-[16px] overflow-hidden rounded-[20px] border border-[#E9EFF4] bg-white">
          {/* عکس مطلب */}
          <div className="relative aspect-[16/9] w-full bg-[#EAF2F1] md:aspect-[21/9]">
            <Image
              src={post.cover_photo_url || '/assets/img/sample/sample-popup.png'}
              alt={post.title}
              fill
              priority
              sizes="(max-width: 1120px) 100vw, 1120px"
              className="object-cover"
            />
            {post.province?.name && (
              <BlogStamp
                label={post.province.name}
                color={accent}
                className="absolute right-[16px] bottom-[16px]"
              />
            )}
          </div>

          <div className="px-[20px] py-[28px] md:px-[40px] md:py-[36px]">
            {/* دسته‌ها */}
            {post.categories?.length > 0 && (
              <div className="flex flex-wrap gap-[8px]">
                {post.categories.map(category => (
                  <Link
                    key={category.id}
                    href={`/blog?category=${category.slug}`}
                    className="text-brand-primary bg-brand-primary/10 rounded-full px-[10px] py-[4px] text-[12px] font-[600] transition-opacity duration-200 hover:opacity-80"
                  >
                    {category.name}
                  </Link>
                ))}
              </div>
            )}

            <h1 className="text-txt-900 mt-[14px] text-right text-[24px] leading-[1.55] font-[700] md:text-[34px] md:leading-[1.45]">
              {post.title}
            </h1>

            <div className="text-txt-500 mt-[14px] flex flex-wrap items-center gap-x-[10px] gap-y-[6px] text-[12.5px]">
              <div className="flex items-center gap-[8px]">
                <div className="relative h-[26px] w-[26px] shrink-0 overflow-hidden rounded-full bg-[#EAF2F1]">
                  <Image
                    src={post.user?.avatar || '/assets/img/avatar-default.png'}
                    alt={post.user?.name || 'نویسنده'}
                    fill
                    className="object-cover"
                  />
                </div>
                <span className="text-txt-900 font-[600]">{post.user?.name}</span>
              </div>
              <span className="h-[3px] w-[3px] rounded-full bg-[#D3DBE0]" />
              <span>{post.published_at_shamsi}</span>
            </div>

            <div className="royal-line mt-[20px] w-full" />

            {/* لید */}
            {post.sub_title && (
              <p className="text-txt-900 mt-[24px] text-right text-[16px] leading-[2.15] font-[700] md:text-[18px]">
                {post.sub_title}
              </p>
            )}

            {/* متن */}
            <div className="mt-[24px] max-w-[760px]">
              <BlogArticleBody body={post.body} />
            </div>

            {/* اشتراک‌گذاری */}
            <div className="mt-[32px] border-t border-[#E9EFF4] pt-[20px]">
              <BlogShare title={post.title} />
            </div>
          </div>
        </article>

        {/* بند: کجا بمانیم */}
        <div className="mt-[24px]">
          <BlogStayCallout provinceName={post.province?.name} />
        </div>

        {/* اقامتگاه‌های مرتبط */}
        {topAccommodations?.length > 0 && (
          <section className="mt-[40px]">
            <div className="flex flex-wrap items-baseline justify-between gap-[8px]">
              <h2 className="text-txt-900 text-[18px] font-[700] md:text-[22px]">
                اقامتگاه‌های <span className="text-brand-primary">{post.province?.name}</span>
              </h2>
              <Link
                href={`/accommodations?text=${encodeURIComponent(post.province?.name || '')}`}
                className="text-txt-400 hover:text-txt-900 text-[13px] transition-colors duration-200"
              >
                دیدن همه ←
              </Link>
            </div>

            <div className="royal-line mt-[12px] w-full" />

            <div className="mt-[20px] grid grid-cols-1 justify-items-center gap-[20px] sm:grid-cols-2 lg:grid-cols-3">
              {topAccommodations.map(stay => (
                <AccommodationCard
                  key={stay.id}
                  className="w-full max-w-[350px]"
                  accommodation={stay}
                />
              ))}
            </div>
          </section>
        )}

        {/* تور(های) مرتبط */}
        {topTours?.length > 0 && (
          <section className="mt-[40px]">
            <h2 className="text-txt-900 text-[18px] font-[700] md:text-[22px]">
              تور <span className="text-brand-primary">{post.province?.name}</span>
            </h2>

            <div className="royal-line mt-[12px] w-full" />

            <div className="scrollbar-hide mt-[20px] flex gap-[16px] overflow-x-auto pb-[4px]">
              {topTours.map(tour => (
                <TourCard key={tour.id} tourDetail={tour} className="shrink-0" />
              ))}
            </div>
          </section>
        )}

        {/* پست‌های دیگر همین استان */}
        {provincePosts?.length > 0 && (
          <section className="mt-[44px]">
            <div className="flex flex-wrap items-baseline justify-between gap-[8px]">
              <h2 className="text-txt-900 text-[18px] font-[700] md:text-[22px]">
                بیشتر از <span className="text-brand-primary">{post.province?.name}</span>
              </h2>
              <Link
                href={`/blog?q=${encodeURIComponent(post.province?.name || '')}`}
                className="text-txt-400 hover:text-txt-900 text-[13px] transition-colors duration-200"
              >
                همه‌ی مطلب‌ها ←
              </Link>
            </div>

            <div className="royal-line mt-[12px] w-full" />

            <div className="mt-[20px] grid grid-cols-1 gap-[20px] md:grid-cols-2 lg:grid-cols-3">
              {provincePosts.map(item => (
                <BlogPostCard key={item.slug} post={item} />
              ))}
            </div>
          </section>
        )}

        {/* مطالب مرتبط */}
        {relatedPosts?.length > 0 && (
          <section className="mt-[44px]">
            <div className="flex flex-wrap items-baseline justify-between gap-[8px]">
              <h2 className="text-txt-900 text-[18px] font-[700] md:text-[22px]">ادامه‌ی سفر</h2>
              <Link
                href="/blog"
                className="text-txt-400 hover:text-txt-900 text-[13px] transition-colors duration-200"
              >
                همه‌ی مطلب‌ها ←
              </Link>
            </div>

            <div className="royal-line mt-[12px] w-full" />

            <div className="mt-[20px] grid grid-cols-1 gap-[20px] md:grid-cols-2 lg:grid-cols-3">
              {relatedPosts.map(item => (
                <BlogPostCard key={item.slug} post={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
