import { SEO_CONFIG, STRUCTURED_DATA_TYPES } from './constants';

/**
 * Generate Organization structured data
 */
export function generateOrganizationStructuredData() {
  return {
    '@context': 'https://schema.org',
    '@type': STRUCTURED_DATA_TYPES.ORGANIZATION,
    name: SEO_CONFIG.siteName,
    url: SEO_CONFIG.siteUrl,
    logo: `${SEO_CONFIG.siteUrl}/logo2.png`,
    description: SEO_CONFIG.defaultDescription,
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+98-21-12345678', // Update with actual phone
      contactType: 'customer service',
      availableLanguage: 'Persian',
    },
    sameAs: [
      SEO_CONFIG.facebookPage,
      `https://instagram.com/${SEO_CONFIG.instagramHandle.replace('@', '')}`,
      `https://twitter.com/${SEO_CONFIG.twitterHandle.replace('@', '')}`,
    ],
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'IR',
      addressLocality: 'تهران', // Update with actual city
      streetAddress: 'آدرس دفتر مرکزی', // Update with actual address
    },
  };
}

/**
 * Generate Website structured data
 */
export function generateWebsiteStructuredData() {
  return {
    '@context': 'https://schema.org',
    '@type': STRUCTURED_DATA_TYPES.WEBSITE,
    name: SEO_CONFIG.siteName,
    url: SEO_CONFIG.siteUrl,
    description: SEO_CONFIG.defaultDescription,
    publisher: {
      '@type': STRUCTURED_DATA_TYPES.ORGANIZATION,
      name: SEO_CONFIG.siteName,
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SEO_CONFIG.siteUrl}/accommodations?search={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

/**
 * Generate Breadcrumb structured data
 */
export function generateBreadcrumbStructuredData(breadcrumbs) {
  return {
    '@context': 'https://schema.org',
    '@type': STRUCTURED_DATA_TYPES.BREADCRUMB,
    itemListElement: breadcrumbs.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${SEO_CONFIG.siteUrl}${item.url}`,
    })),
  };
}

/**
 * Generate Accommodation (LodgingBusiness) structured data
 */
export function generateAccommodationStructuredData(accommodation) {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': STRUCTURED_DATA_TYPES.ACCOMMODATION,
    name: accommodation.name,
    description: accommodation.description,
    url: `${SEO_CONFIG.siteUrl}/accommodations/${accommodation.id}`,
    image: accommodation.images?.map(img => img.url) || [accommodation.main_image],
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'IR',
      addressRegion: accommodation.province,
      addressLocality: accommodation.city,
      streetAddress: accommodation.address,
    },
    geo:
      accommodation.latitude && accommodation.longitude
        ? {
            '@type': 'GeoCoordinates',
            latitude: accommodation.latitude,
            longitude: accommodation.longitude,
          }
        : undefined,
    telephone: accommodation.phone,
    priceRange: accommodation.price_range || '$$',
    starRating: accommodation.rating
      ? {
          '@type': 'Rating',
          ratingValue: accommodation.rating,
          bestRating: 5,
        }
      : undefined,
    amenityFeature:
      accommodation.amenities?.map(amenity => ({
        '@type': 'LocationFeatureSpecification',
        name: amenity.name,
        value: true,
      })) || [],
  };

  // Add reviews if available
  if (accommodation.reviews && accommodation.reviews.length > 0) {
    structuredData.review = accommodation.reviews.map(review => ({
      '@type': 'Review',
      author: {
        '@type': 'Person',
        name: review.author_name || 'مهمان',
      },
      reviewRating: {
        '@type': 'Rating',
        ratingValue: review.rating,
        bestRating: 5,
      },
      reviewBody: review.comment,
      datePublished: review.created_at,
    }));

    // Add aggregate rating
    const avgRating =
      accommodation.reviews.reduce((sum, review) => sum + review.rating, 0) /
      accommodation.reviews.length;
    structuredData.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: avgRating.toFixed(1),
      reviewCount: accommodation.reviews.length,
      bestRating: 5,
    };
  }

  return structuredData;
}

/**
 * Generate Tour (TouristTrip) structured data
 */
export function generateTourStructuredData(tour) {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': STRUCTURED_DATA_TYPES.TOUR,
    name: tour.title,
    description: tour.description,
    url: `${SEO_CONFIG.siteUrl}/tours/${tour.id}`,
    image: tour.images?.map(img => img.url) || [tour.main_image],
    provider: {
      '@type': STRUCTURED_DATA_TYPES.ORGANIZATION,
      name: SEO_CONFIG.siteName,
      url: SEO_CONFIG.siteUrl,
    },
    touristType: 'خانواده، طبیعت‌گردان، بوم‌گرد',
    itinerary:
      tour.itinerary?.map((day, index) => ({
        '@type': 'Day',
        name: `روز ${index + 1}`,
        description: day.description,
      })) || [],
    duration: tour.duration ? `P${tour.duration}D` : undefined,
    offers: tour.price
      ? {
          '@type': 'Offer',
          price: tour.price,
          priceCurrency: 'IRR',
          availability: 'https://schema.org/InStock',
          validFrom: new Date().toISOString(),
        }
      : undefined,
  };

  // Add reviews if available
  if (tour.reviews && tour.reviews.length > 0) {
    structuredData.review = tour.reviews.map(review => ({
      '@type': 'Review',
      author: {
        '@type': 'Person',
        name: review.author_name || 'مسافر',
      },
      reviewRating: {
        '@type': 'Rating',
        ratingValue: review.rating,
        bestRating: 5,
      },
      reviewBody: review.comment,
      datePublished: review.created_at,
    }));
  }

  return structuredData;
}

/**
 * Generate FAQ structured data
 */
export function generateFAQStructuredData(faqs) {
  return {
    '@context': 'https://schema.org',
    '@type': STRUCTURED_DATA_TYPES.FAQ,
    mainEntity: faqs.map(faq => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

/**
 * Generate Article structured data for blog posts
 */
export function generateArticleStructuredData(article) {
  return {
    '@context': 'https://schema.org',
    '@type': STRUCTURED_DATA_TYPES.ARTICLE,
    headline: article.title,
    description: article.excerpt || article.description,
    image: article.featured_image || article.image,
    author: {
      '@type': 'Person',
      name: article.author || SEO_CONFIG.author,
    },
    publisher: {
      '@type': STRUCTURED_DATA_TYPES.ORGANIZATION,
      name: SEO_CONFIG.siteName,
      logo: {
        '@type': 'ImageObject',
        url: `${SEO_CONFIG.siteUrl}/logo2.png`,
      },
    },
    datePublished: article.published_at || article.created_at,
    dateModified: article.updated_at || article.published_at || article.created_at,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${SEO_CONFIG.siteUrl}/blog/${article.slug || article.id}`,
    },
  };
}

/**
 * Utility function to inject structured data into page
 */
export function injectStructuredData(data) {
  if (typeof window !== 'undefined') {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(data);
    document.head.appendChild(script);
  }
}
