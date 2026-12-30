import { Container } from '@/components/layout/container';
import { HostContent } from '@/components/layout/host';
import { CustomBreadcrumb } from '@/components/ui/breadcrumb';

export const metadata = {
  title: 'بومبان شوید - کسب درآمد از اقامتگاه | بومیرو',
  description:
    'با بومیرو بومبان شوید و از اقامتگاه خود درآمد کسب کنید. +۲۵۰۰ بومبان فعال، میانگین درآمد ۱۵ میلیون تومان، پشتیبانی ۲۴ ساعته و بیمه کامل.',
  keywords: [
    'بومبان شدن',
    'کسب درآمد از اقامتگاه',
    'اجاره اقامتگاه',
    'میزبانی',
    'بومیرو',
    'درآمد اضافی',
    'اقامتگاه بومگردی',
    'ثبت اقامتگاه',
  ],
  openGraph: {
    title: 'بومبان شوید - کسب درآمد از اقامتگاه | بومیرو',
    description:
      'با بومیرو بومبان شوید و از اقامتگاه خود درآمد کسب کنید. +۲۵۰۰ بومبان فعال، میانگین درآمد ۱۵ میلیون تومان',
    type: 'website',
    locale: 'fa_IR',
    siteName: 'بومیرو',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'بومبان شوید - کسب درآمد از اقامتگاه | بومیرو',
    description: 'با بومیرو بومبان شوید و از اقامتگاه خود درآمد کسب کنید. +۲۵۰۰ بومبان فعال',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: '/logo2.png',
  },
};

export default function BoombanPage() {
  return (
    <>
      <Container className="border-b-input mb-[10px] border-b py-[20px]">
        <CustomBreadcrumb className="mb-0 border-0 py-0" />
      </Container>
      <Container>
        <HostContent />
      </Container>
    </>
  );
}
