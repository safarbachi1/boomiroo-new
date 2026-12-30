'use client';

import { cn } from '@/lib/utils';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '../shadcn/breadcrumb';
import { Fragment } from 'react';
import { usePathname } from 'next/navigation';

// نگاشت مسیر‌ها به عنوان‌های فارسی
const segmentTitles = {
  tours: 'تور‌ها',
  accommodations: 'اقامتگاه',
  blog: 'بلاگ',
  search: 'جستجو',
  confirm: 'رزرو',
  passengers: 'رزرو',
  preview: 'رزرو',
  about_us: 'درباره ما',
  contact_us: 'تماس با ما',
  boomigram: 'بومیگرام',
  host: 'بومبان',
  profile: 'پروفایل',
  user: 'کاربری',
  host: 'بومبان',
  faq: 'سوالات متداول',
  survey: 'پرسشنامه',
};

function CustomBreadcrumb({ activeLink, className }) {
  const pathname = usePathname();

  if (pathname === '/') return null;

  const segments = pathname.split('/').filter(Boolean);

  const items = segments.map((segment, index) => {
    const href = '/' + segments.slice(0, index + 1).join('/');

    let title = segmentTitles[segment] || decodeURIComponent(segment);

    // جزئیات تور یا اقامتگاه
    if (index === 1 && (segments[0] === 'tours' || segments[0] === 'accommodations')) {
      title = activeLink || (segments[0] === 'tours' ? 'جزئیات تور' : 'جزئیات اقامتگاه');
    }

    // صفحات رزرو
    if (index === 2 && (segments[0] === 'tours' || segments[0] === 'accommodations')) {
      title = segments[0] === 'tours' ? 'رزرو تور' : 'رزرو اقامتگاه';
    }

    // پروفایل کاربری و میزبان
    if (segments[0] === 'profile' && index === 1) {
      title = segment === 'user' ? 'پروفایل کاربری' : segment === 'host' ? 'پروفایل بومبان' : title;
    }

    return { title, href, isLast: index === segments.length - 1 };
  });

  return (
    <div className={cn('flex-start border-b-input mb-[10px] w-full border-b py-[20px]', className)}>
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/">صفحه اصلی</BreadcrumbLink>
          </BreadcrumbItem>
          {segments.length > 0 && <BreadcrumbSeparator />}

          {items.map((link, index) => (
            <Fragment key={index}>
              {link.isLast ? (
                <BreadcrumbItem>
                  <BreadcrumbPage>{link.title}</BreadcrumbPage>
                </BreadcrumbItem>
              ) : (
                <BreadcrumbItem>
                  <BreadcrumbLink href={link.href}>{link.title}</BreadcrumbLink>
                </BreadcrumbItem>
              )}
              {!link.isLast && <BreadcrumbSeparator />}
            </Fragment>
          ))}
        </BreadcrumbList>
      </Breadcrumb>
    </div>
  );
}

export default CustomBreadcrumb;
