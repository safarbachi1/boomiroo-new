import { SEO_CONFIG } from '@/lib/seo/constants';

// Static pages that should be included in sitemap
const staticPages = [
  {
    url: '/',
    changeFreq: 'daily',
    priority: 1.0,
  },
  {
    url: '/accommodations',
    changeFreq: 'daily',
    priority: 0.9,
  },
  {
    url: '/tours',
    changeFreq: 'daily',
    priority: 0.9,
  },
  {
    url: '/about_us',
    changeFreq: 'monthly',
    priority: 0.7,
  },
  {
    url: '/contact_us',
    changeFreq: 'monthly',
    priority: 0.6,
  },
  {
    url: '/faq',
    changeFreq: 'weekly',
    priority: 0.6,
  },
];

async function fetchDynamicPages() {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://panel.boomiro.com/api';
    const timeout = 10000; // 10 seconds timeout
    
    // Create fetch with timeout
    const fetchWithTimeout = async (url) => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);
      
      try {
        const response = await fetch(url, {
          signal: controller.signal,
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
          }
        });
        clearTimeout(timeoutId);
        return response;
      } catch (error) {
        clearTimeout(timeoutId);
        throw error;
      }
    };

    const dynamicPages = [];

    // Fetch accommodations with timeout
    try {
      const accommodationsResponse = await fetchWithTimeout(`${apiUrl}/accommodations?per_page=1000`);
      if (accommodationsResponse.ok) {
        const accommodations = await accommodationsResponse.json();
        if (accommodations.data && Array.isArray(accommodations.data)) {
          accommodations.data.forEach(accommodation => {
            if (accommodation.id) {
              dynamicPages.push({
                url: `/accommodations/${accommodation.id}`,
                changeFreq: 'weekly',
                priority: 0.8,
                lastMod: accommodation.updated_at || accommodation.created_at,
              });
            }
          });
        }
      }
    } catch (error) {
      console.warn('Failed to fetch accommodations for sitemap:', error.message);
    }

    // Fetch tours with timeout
    try {
      const toursResponse = await fetchWithTimeout(`${apiUrl}/tours?per_page=1000`);
      if (toursResponse.ok) {
        const tours = await toursResponse.json();
        if (tours.data && Array.isArray(tours.data)) {
          tours.data.forEach(tour => {
            if (tour.id) {
              dynamicPages.push({
                url: `/tours/${tour.id}`,
                changeFreq: 'weekly',
                priority: 0.8,
                lastMod: tour.updated_at || tour.created_at,
              });
            }
          });
        }
      }
    } catch (error) {
      console.warn('Failed to fetch tours for sitemap:', error.message);
    }

    return dynamicPages;
  } catch (error) {
    console.error('Error fetching dynamic pages for sitemap:', error);
    return [];
  }
}

function generateSitemapXML(pages) {
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .map(page => {
    const lastMod = page.lastMod ? `<lastmod>${new Date(page.lastMod).toISOString()}</lastmod>` : '';
    return `  <url>
    <loc>${SEO_CONFIG.siteUrl}${page.url}</loc>
    <changefreq>${page.changeFreq}</changefreq>
    <priority>${page.priority}</priority>
    ${lastMod}
  </url>`;
  })
  .join('\n')}
</urlset>`;

  return sitemap;
}

export async function GET() {
  try {
    const dynamicPages = await fetchDynamicPages();
    const allPages = [...staticPages, ...dynamicPages];
    const sitemap = generateSitemapXML(allPages);

    return new Response(sitemap, {
      status: 200,
      headers: {
        'Content-Type': 'application/xml',
        'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
      },
    });
  } catch (error) {
    console.error('Error generating sitemap:', error);
    return new Response('Error generating sitemap', { status: 500 });
  }
}
