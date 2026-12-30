import Image from 'next/image';
import Link from 'next/link';
import BlogStamp from './BlogStamp';
import { themeFor } from '@/features/blog/theme';

function BlogPostCard({ post }) {
  const accent = themeFor(post.province?.id ?? post.province?.name ?? post.slug).accent;
  const category = post.categories?.[0]?.name;

  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-[16px] border border-[#E9EFF4] bg-white transition-[transform,box-shadow] duration-300 hover:-translate-y-[3px] hover:shadow-[0_16px_32px_-22px_rgba(16,24,40,0.35)] focus-visible:ring-2 focus-visible:ring-[#159D9B] focus-visible:outline-none motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <div className="relative h-[180px] w-full overflow-hidden bg-[#F0F4F3]">
        <Image
          src={post.cover_photo_url || '/assets/img/sample/sample-popup.png'}
          alt={post.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 350px"
          className="object-cover transition-transform duration-[600ms] group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
        {post.province?.name && (
          <BlogStamp
            label={post.province.name}
            color={accent}
            className="absolute right-[12px] bottom-[12px]"
          />
        )}
      </div>

      <div className="flex flex-1 flex-col p-[16px]">
        {category && (
          <span className="text-[11.5px] font-[600]" style={{ color: accent }}>
            {category}
          </span>
        )}

        <h3 className="text-txt-900 mt-[8px] text-right text-[16px] leading-[1.75] font-[700]">
          {post.title}
        </h3>

        {post.sub_title && (
          <p className="text-txt-500 mt-[8px] line-clamp-2 text-right text-[13px] leading-[2]">
            {post.sub_title}
          </p>
        )}

        <div className="text-txt-400 mt-auto flex items-center gap-[8px] pt-[16px] text-[11.5px]">
          <span>{post.published_at_shamsi}</span>
        </div>
      </div>
    </Link>
  );
}

export default BlogPostCard;
