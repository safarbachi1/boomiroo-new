'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useMediaQuery } from '@/hooks/useMediaQuery';

export default function PromoBanner({ banner }) {
  const isMobile = useMediaQuery('only screen and (max-width:1024px)');

  // اگر بنر وجود نداشت، چیزی نمایش نده
  if (!banner || (!banner.image && !banner.image_desktop && !banner.image_mobile)) {
    return null;
  }

  const bannerImage = isMobile
    ? banner.image_mobile || banner.image
    : banner.image_desktop || banner.image;

  const BannerContent = () => (
    <div className="relative h-[60px] w-full overflow-hidden bg-gray-100">
      <Image
        src={bannerImage}
        alt={banner.title || 'بنر'}
        fill
        className="object-cover"
        priority={true}
        sizes="100vw"
        quality={85}
      />
    </div>
  );

  // اگر لینک داشت، با Link بپیچ
  if (banner.link) {
    return (
      <div className="fixed top-0 right-0 left-0 z-0 w-full">
        <Link href={banner.link} className="block w-full">
          <BannerContent />
        </Link>
      </div>
    );
  }

  // اگر لینک نداشت، فقط تصویر نمایش بده
  return (
    <div className="fixed top-0 right-0 left-0 z-0 w-full">
      <BannerContent />
    </div>
  );
}
