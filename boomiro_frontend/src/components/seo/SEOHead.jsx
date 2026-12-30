'use client';

import Head from 'next/head';
import { useEffect } from 'react';

/**
 * SEO Head component for client-side SEO enhancements
 */
export function SEOHead({ 
  structuredData = [], 
  canonicalUrl,
  hrefLang = {},
  preloadImages = [],
  preconnectDomains = [],
  children 
}) {
  useEffect(() => {
    // Add structured data scripts
    structuredData.forEach((data, index) => {
      const existingScript = document.querySelector(`script[data-seo-structured-${index}]`);
      if (existingScript) {
        existingScript.remove();
      }

      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute(`data-seo-structured-${index}`, 'true');
      script.textContent = JSON.stringify(data);
      document.head.appendChild(script);
    });

    // Cleanup on unmount
    return () => {
      structuredData.forEach((_, index) => {
        const scriptToRemove = document.querySelector(`script[data-seo-structured-${index}]`);
        if (scriptToRemove) {
          scriptToRemove.remove();
        }
      });
    };
  }, [structuredData]);

  return (
    <Head>
      {/* Canonical URL */}
      {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}
      
      {/* Hreflang tags */}
      {Object.entries(hrefLang).map(([lang, url]) => (
        <link key={lang} rel="alternate" hrefLang={lang} href={url} />
      ))}
      
      {/* Preload critical images */}
      {preloadImages.map((image, index) => (
        <link
          key={index}
          rel="preload"
          href={image.src}
          as="image"
          type={image.type || 'image/jpeg'}
        />
      ))}
      
      {/* Preconnect to external domains */}
      {preconnectDomains.map((domain, index) => (
        <link key={index} rel="preconnect" href={domain} />
      ))}
      
      {children}
    </Head>
  );
}

/**
 * Performance monitoring for Core Web Vitals
 */
export function WebVitalsScript() {
  useEffect(() => {
    // Only load in production
    if (process.env.NODE_ENV !== 'production') return;

    const script = document.createElement('script');
    script.innerHTML = `
      // Web Vitals tracking
      function sendToAnalytics(metric) {
        // Send to your analytics service
        console.log('Web Vital:', metric);
      }

      // Import and use web-vitals library if available
      if (window.webVitals) {
        webVitals.getCLS(sendToAnalytics);
        webVitals.getFID(sendToAnalytics);
        webVitals.getFCP(sendToAnalytics);
        webVitals.getLCP(sendToAnalytics);
        webVitals.getTTFB(sendToAnalytics);
      }
    `;
    document.head.appendChild(script);

    return () => {
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, []);

  return null;
}
