/**
 * بک‌اند بدنه‌ی مطلب را همیشه HTML آماده می‌دهد (`post.body`، مثلاً `<p>...</p>`)
 * نه بلوکِ ساختاریافته — پس اینجا فقط رندرش می‌کند، با استایلِ اسکوپ‌شده‌ی
 * `.blog-prose` در globals.css (تیتر، لیست، quote، لینک، عکسِ داخل متن).
 */
function BlogArticleBody({ body }) {
  if (!body) return null;

  return <div className="blog-prose" dangerouslySetInnerHTML={{ __html: body }} />;
}

export default BlogArticleBody;
