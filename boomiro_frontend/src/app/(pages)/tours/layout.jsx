import '../../globals.css';
import Navbar from '@/components/ui/navbar';
import Footer from '@/components/layout/footer';
import { CustomBreadcrumb } from '@/components/ui/breadcrumb';
import { Container } from '@/components/layout/container';

export const metadata = {
  title: 'تورها',
  description:
    'با تورهای متنوع بوم‌گردی بومیرو، سفری منحصربه‌فرد به دل طبیعت ایران را تجربه کنید. از کویرگردی و جنگل‌نوردی تا زندگی روستایی و تجربه فرهنگ محلی، همراه با راهنمایان محلی و اقامتگاه‌های بومی.',
  icons: {
    icon: '/logo2.png',
  },
};

export default function LandingTourLayout({ children }) {
  return (
    <div className="scrollbar-hide flex w-full flex-col items-center">
      <Navbar />
      <div className="w-full">{children}</div>
      <Footer />
    </div>
  );
}
