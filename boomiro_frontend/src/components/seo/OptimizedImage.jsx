'use client';

import Image from 'next/image';
import { useState } from 'react';

/**
 * SEO-optimized Image component with proper alt text and lazy loading
 */
export function OptimizedImage({
  src,
  alt,
  width,
  height,
  className = '',
  priority = false,
  quality = 75,
  placeholder = 'blur',
  blurDataURL = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAIAAoDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R//2Q==',
  fill = false,
  sizes,
  onLoad,
  onError,
  ...props
}) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const handleLoad = (event) => {
    setIsLoading(false);
    if (onLoad) onLoad(event);
  };

  const handleError = (event) => {
    setIsLoading(false);
    setHasError(true);
    if (onError) onError(event);
  };

  // Generate appropriate alt text if not provided
  const optimizedAlt = alt || 'تصویر بومیرو';

  // Default sizes for responsive images
  const defaultSizes = sizes || '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw';

  if (hasError) {
    return (
      <div 
        className={`flex items-center justify-center bg-gray-200 ${className}`}
        style={{ width, height }}
      >
        <span className="text-gray-500 text-sm">تصویر یافت نشد</span>
      </div>
    );
  }

  return (
    <div className={`relative ${isLoading ? 'animate-pulse bg-gray-200' : ''}`}>
      <Image
        src={src}
        alt={optimizedAlt}
        width={fill ? undefined : width}
        height={fill ? undefined : height}
        fill={fill}
        className={className}
        priority={priority}
        quality={quality}
        placeholder={placeholder}
        blurDataURL={blurDataURL}
        sizes={fill ? defaultSizes : undefined}
        onLoad={handleLoad}
        onError={handleError}
        {...props}
      />
      {isLoading && (
        <div className="absolute inset-0 bg-gray-200 animate-pulse rounded" />
      )}
    </div>
  );
}

/**
 * SEO-optimized Image component specifically for accommodation images
 */
export function AccommodationImage({ accommodation, ...props }) {
  const alt = `${accommodation?.name || 'اقامتگاه'} - ${accommodation?.city || ''} ${accommodation?.province || ''}`.trim();
  
  return (
    <OptimizedImage
      alt={alt}
      {...props}
    />
  );
}

/**
 * SEO-optimized Image component specifically for tour images
 */
export function TourImage({ tour, ...props }) {
  const alt = `${tour?.title || 'تور'} - ${tour?.destination || ''} ${tour?.origin_city?.name || ''}`.trim();
  
  return (
    <OptimizedImage
      alt={alt}
      {...props}
    />
  );
}
