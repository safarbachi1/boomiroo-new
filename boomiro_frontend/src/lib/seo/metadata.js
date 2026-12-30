import { SEO_CONFIG, PAGE_TYPES } from './constants';

/**
 * Generate metadata for different page types
 */
export function generateMetadata({
  title,
  description,
  keywords = [],
  image,
  url,
  type = 'website',
  noIndex = false,
  canonicalUrl,
  alternateUrls = {},
}) {
  const fullTitle = title ? `${title} | ${SEO_CONFIG.siteName}` : SEO_CONFIG.defaultTitle;
  const fullDescription = description || SEO_CONFIG.defaultDescription;
  const fullKeywords = [...SEO_CONFIG.defaultKeywords, ...keywords].join(', ');
  const fullUrl = url ? `${SEO_CONFIG.siteUrl}${url}` : SEO_CONFIG.siteUrl;
  const imageUrl = image
    ? image.startsWith('http')
      ? image
      : `${SEO_CONFIG.siteUrl}${image}`
    : `${SEO_CONFIG.siteUrl}/logo2.png`;

  return {
    title: fullTitle,
    description: fullDescription,
    keywords: fullKeywords,
    authors: [{ name: SEO_CONFIG.author }],
    creator: SEO_CONFIG.author,
    publisher: SEO_CONFIG.siteName,
    robots: noIndex ? 'noindex, nofollow' : 'index, follow',
    canonical: canonicalUrl || fullUrl,
    alternates: {
      canonical: canonicalUrl || fullUrl,
      languages: {
        'fa-IR': fullUrl,
        ...alternateUrls,
      },
    },
    openGraph: {
      type,
      locale: SEO_CONFIG.locale,
      url: fullUrl,
      title: fullTitle,
      description: fullDescription,
      siteName: SEO_CONFIG.siteName,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: title || SEO_CONFIG.defaultTitle,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      site: SEO_CONFIG.twitterHandle,
      creator: SEO_CONFIG.twitterHandle,
      title: fullTitle,
      description: fullDescription,
      images: [imageUrl],
    },
    other: {
      'fb:app_id': '123456789', // Update with actual Facebook App ID
    },
    verification: {
      google: 'your-google-verification-code', // Update with actual verification code
      yandex: 'your-yandex-verification-code', // Update with actual verification code
    },
  };
}

/**
 * Generate metadata for home page
 */
export function generateHomeMetadata() {
  return generateMetadata({
    title: null, // Use default title
    description: SEO_CONFIG.defaultDescription,
    keywords: ['صفحه اصلی', 'خانه', 'بومیرو'],
    url: '/',
    type: 'website',
  });
}

/**
 * Generate metadata for accommodations listing page
 */
export function generateAccommodationsMetadata({ province, city, filters = {} }) {
  let title = 'اقامتگاه های روستایی';
  let description = 'جستجو و رزرو بهترین اقامتگاه های روستایی و بوم گردی در سراسر ایران';
  let keywords = ['لیست اقامتگاه', 'جستجو اقامتگاه'];

  if (province) {
    title = `اقامتگاه های روستایی ${province}`;
    description = `رزرو اقامتگاه های روستایی و بوم گردی در ${province}. بهترین اقامتگاه های سنتی و طبیعی`;
    keywords.push(province, `اقامتگاه ${province}`, `بوم گردی ${province}`);
  }

  if (city) {
    title = `اقامتگاه های روستایی ${city}`;
    description = `رزرو اقامتگاه های روستایی در ${city}. تجربه اقامت در طبیعت بکر و محیط آرام روستایی`;
    keywords.push(city, `اقامتگاه ${city}`, `بوم گردی ${city}`);
  }

  return generateMetadata({
    title,
    description,
    keywords,
    url: '/accommodations',
    type: 'website',
  });
}

/**
 * Generate metadata for single accommodation page
 */
export function generateAccommodationMetadata({ accommodation }) {
  const title = accommodation?.name || 'اقامتگاه روستایی';
  const description = accommodation?.description
    ? accommodation.description.substring(0, 160) + '...'
    : `رزرو ${title} - اقامتگاه روستایی با امکانات کامل و محیط آرام طبیعی`;

  const keywords = [
    accommodation?.province,
    accommodation?.city,
    'رزرو اقامتگاه',
    'بوم گردی',
    accommodation?.type,
  ].filter(Boolean);

  const image = accommodation?.images?.[0]?.url || accommodation?.main_image;

  return generateMetadata({
    title,
    description,
    keywords,
    image,
    url: `/accommodations/${accommodation?.id}`,
    type: 'article',
  });
}

/**
 * Generate metadata for tours listing page
 */
export function generateToursMetadata({ destination, type } = {}) {
  let title = 'تورهای روستایی و بوم گردی';
  let description = 'بهترین تورهای روستایی و بوم گردی ایران. تجربه سفری متفاوت در دل طبیعت';
  let keywords = ['تور روستایی', 'بوم گردی', 'تور طبیعت'];

  if (destination) {
    title = `تورهای روستایی ${destination}`;
    description = `تورهای روستایی و بوم گردی ${destination}. سفری فراموش نشدنی در دل طبیعت`;
    keywords.push(destination, `تور ${destination}`);
  }

  return generateMetadata({
    title,
    description,
    keywords,
    url: '/tours',
    type: 'website',
  });
}

/**
 * Generate metadata for single tour page
 */
export function generateTourMetadata({ tour }) {
  const title = tour?.title || 'تور روستایی';
  const description = tour?.description
    ? tour.description.substring(0, 160) + '...'
    : `${title} - تجربه سفری متفاوت در دل طبیعت بکر و روستاهای زیبا`;

  const keywords = [
    tour?.destination,
    'تور روستایی',
    'بوم گردی',
    tour?.type,
    tour?.duration && `تور ${tour.duration} روزه`,
  ].filter(Boolean);

  const image = tour?.images?.[0]?.url || tour?.main_image;

  return generateMetadata({
    title,
    description,
    keywords,
    image,
    url: `/tours/${tour?.id}`,
    type: 'article',
  });
}

/**
 * Generate metadata for static pages
 */
export function generateStaticPageMetadata(pageType) {
  const pageConfigs = {
    [PAGE_TYPES.ABOUT]: {
      title: 'درباره ما',
      description:
        'آشنایی با بومیرو، مرجع اقامتگاه ها و رویداد های روستایی. ماموریت، چشم انداز و خدمات ما',
      keywords: ['درباره بومیرو', 'معرفی شرکت', 'خدمات گردشگری'],
      url: '/about_us',
    },
    [PAGE_TYPES.CONTACT]: {
      title: 'تماس با ما',
      description: 'راه های ارتباط با تیم بومیرو. آدرس، شماره تماس و فرم تماس',
      keywords: ['تماس با بومیرو', 'شماره تماس', 'آدرس'],
      url: '/contact_us',
    },
    [PAGE_TYPES.FAQ]: {
      title: 'سوالات متداول',
      description: 'پاسخ به سوالات متداول درباره رزرو اقامتگاه، تور و خدمات بومیرو',
      keywords: ['سوالات متداول', 'راهنما', 'پشتیبانی'],
      url: '/faq',
    },
  };

  const config = pageConfigs[pageType];
  if (!config) {
    return generateMetadata({});
  }

  return generateMetadata(config);
}
