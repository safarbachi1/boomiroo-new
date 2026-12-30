import { SEO_CONFIG } from '@/lib/seo/constants';

export async function GET() {
  const robotsTxt = `User-agent: *
Allow: /

# Disallow admin and private areas
Disallow: /api/
Disallow: /admin/
Disallow: /profile/
Disallow: /_next/
Disallow: /static/

# Allow important pages
Allow: /accommodations
Allow: /tours
Allow: /about_us
Allow: /contact_us
Allow: /faq

# Sitemap
Sitemap: ${SEO_CONFIG.siteUrl}/sitemap.xml

# Crawl delay
Crawl-delay: 1`;

  return new Response(robotsTxt, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain',
      'Cache-Control': 'public, max-age=86400', // Cache for 24 hours
    },
  });
}
