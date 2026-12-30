import BlogIndex from '@/components/layout/blog/BlogIndex';
import { getBlogLanding, getBlogPosts, searchBlogPosts } from '@/lib/server/actions/blog';

export default async function BlogPage({ searchParams }) {
  const params = await searchParams;
  const category = params?.category || null;
  const tag = params?.tag || null;
  const query = params?.q || '';
  const page = Number(params?.page) || 1;
  const isFiltering = Boolean(category || tag || query);

  const { landingRes, landingErr } = await getBlogLanding({
    posts_limit: 8,
    categories_limit: 12,
    tags_limit: 16,
  });
  const categories = landingRes?.categories ?? [];
  const tags = landingRes?.tags ?? [];
  const latestPosts = landingRes?.latest_posts ?? [];

  let posts = latestPosts;
  let meta = null;
  let heroPost = latestPosts[0] ?? null;
  let hasError = Boolean(landingErr);

  if (isFiltering) {
    if (query) {
      const categoryId = categories.find(item => item.slug === category)?.id;
      const tagId = tags.find(item => item.slug === tag)?.id;
      const { searchRes, searchErr } = await searchBlogPosts({
        q: query,
        category_id: categoryId,
        tag_id: tagId,
        per_page: 12,
        page,
      });
      posts = searchRes?.data ?? [];
      meta = searchRes?.meta ?? null;
      hasError = hasError || Boolean(searchErr);
    } else {
      const { postsRes, postsErr } = await getBlogPosts({
        category_slug: category || undefined,
        tag_slug: tag || undefined,
        per_page: 12,
        page,
      });
      posts = postsRes?.data ?? [];
      meta = postsRes?.meta ?? null;
      hasError = hasError || Boolean(postsErr);
    }
    heroPost = null;
  }

  return (
    <BlogIndex
      categories={categories}
      tags={tags}
      heroPost={heroPost}
      posts={isFiltering ? posts : posts.slice(1)}
      meta={meta}
      isFiltering={isFiltering}
      activeCategory={category}
      activeTag={tag}
      initialQuery={query}
      hasError={hasError}
    />
  );
}
