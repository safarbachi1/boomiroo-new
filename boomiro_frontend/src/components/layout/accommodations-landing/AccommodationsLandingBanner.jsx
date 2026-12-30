'use client';

import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { BannerSkeleton } from '@/components/ui/loading/skeleton';

function AccommodationsLandingBanner({ banner, isMobile, isLoading }) {
  if (isLoading) {
    return <BannerSkeleton className="sm:h-[148px]" />;
  }

  const bannerItem = banner?.[0];
  const imageSrc = bannerItem
    ? isMobile
      ? bannerItem.image_mobile || bannerItem.image_desktop
      : bannerItem.image_desktop || bannerItem.image_mobile
    : '/assets/img/background/accommodation-back.png';

  const bannerContent = (
    <div
      className={cn(
        'relative w-[calc(100%+40px)] overflow-hidden rounded-[12px] shadow-[0_4px_16px_-6px_rgba(0,0,0,0.18)]',
        '-mx-[20px] aspect-[16/9] min-h-[180px] sm:mx-0 sm:aspect-auto sm:h-[148px] sm:min-h-0 sm:w-full sm:rounded-[16px] sm:shadow-none',
      )}
    >
      <Image
        src={imageSrc}
        alt={bannerItem?.title || 'بنر اقامتگاه‌ها'}
        fill
        priority
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 600px"
        className="object-cover object-center"
      />
    </div>
  );

  if (bannerItem?.link) {
    return (
      <Link href={bannerItem.link} className="block w-full" aria-label={bannerItem?.title || 'مشاهده بنر'}>
        {bannerContent}
      </Link>
    );
  }

  return bannerContent;
}

export default AccommodationsLandingBanner;
