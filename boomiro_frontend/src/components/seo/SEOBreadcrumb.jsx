'use client';

import { generateBreadcrumbStructuredData } from '@/lib/seo/structured-data';
import { CustomBreadcrumb } from '@/components/ui/breadcrumb';
import { useEffect } from 'react';

/**
 * SEO-optimized Breadcrumb component with structured data
 */
export function SEOBreadcrumb({ breadcrumbs, className, ...props }) {
  useEffect(() => {
    if (breadcrumbs && breadcrumbs.length > 0) {
      // Generate and inject breadcrumb structured data
      const structuredData = generateBreadcrumbStructuredData(breadcrumbs);
      
      // Remove existing breadcrumb structured data
      const existingScript = document.querySelector('script[data-breadcrumb-structured-data]');
      if (existingScript) {
        existingScript.remove();
      }

      // Add new structured data
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-breadcrumb-structured-data', 'true');
      script.textContent = JSON.stringify(structuredData);
      document.head.appendChild(script);

      // Cleanup on unmount
      return () => {
        const scriptToRemove = document.querySelector('script[data-breadcrumb-structured-data]');
        if (scriptToRemove) {
          scriptToRemove.remove();
        }
      };
    }
  }, [breadcrumbs]);

  return (
    <CustomBreadcrumb 
      className={className}
      {...props}
    />
  );
}
